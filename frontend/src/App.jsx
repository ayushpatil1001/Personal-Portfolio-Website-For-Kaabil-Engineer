import { useState, useEffect, useRef, useCallback } from "react";

const PHOTO = "/profile.jpg";

/* ════════════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════════════ */
function useInView(opts = {}) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setV(true); o.unobserve(el); }
    }, { threshold: opts.threshold || 0.1 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, v];
}

function useMouse() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const fn = e => setPos({ x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 });
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, []);
  return pos;
}

function useCountUp(end, active) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    const tick = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1500, 1);
      setV(Math.floor((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, end]);
  return v;
}

/* ════════════════════════════════════════════════════════════════
   REVEAL WRAPPER  — pop up with spring
════════════════════════════════════════════════════════════════ */
function Reveal({ children, delay = 0, x = 0, y = 40, scale = 0.95, style = {} }) {
  const [ref, v] = useInView();
  return (
    <div ref={ref} style={{
      opacity: v ? 1 : 0,
      transform: v ? "none" : `translate(${x}px,${y}px) scale(${scale})`,
      transition: `opacity .7s cubic-bezier(.22,1,.36,1) ${delay}s, transform .7s cubic-bezier(.22,1,.36,1) ${delay}s`,
      willChange: "opacity, transform",
      ...style,
    }}>{children}</div>
  );
}

/* ════════════════════════════════════════════════════════════════
   DATA
════════════════════════════════════════════════════════════════ */
const JOBS = [
  { id:1, co:"Google",    role:"SWE Intern",          loc:"Remote",  type:"Internship", L:"G", bg:"#4285F4", pay:"₹80K/mo",  link:"https://careers.google.com/jobs/results/?employment_type=INTERN" },
  { id:2, co:"Microsoft", role:"Azure Cloud Intern",  loc:"Hybrid",  type:"Internship", L:"M", bg:"#00A4EF", pay:"₹75K/mo",  link:"https://jobs.microsoft.com/en-us/search?wt=internship" },
  { id:3, co:"Razorpay",  role:"Frontend Developer",  loc:"Remote",  type:"Full-time",  L:"R", bg:"#2EB872", pay:"₹12 LPA",  link:"https://razorpay.com/jobs/" },
  { id:4, co:"Flipkart",  role:"Data Analyst Intern", loc:"Hybrid",  type:"Internship", L:"F", bg:"#F4842C", pay:"₹50K/mo",  link:"https://www.flipkartcareers.com/" },
  { id:5, co:"Swiggy",    role:"Backend Intern",      loc:"Remote",  type:"Internship", L:"S", bg:"#FC8019", pay:"₹60K/mo",  link:"https://careers.swiggy.com/" },
  { id:6, co:"CRED",      role:"Android Developer",   loc:"Hybrid",  type:"Full-time",  L:"C", bg:"#1abc9c", pay:"₹15 LPA",  link:"https://careers.cred.club/" },
  { id:7, co:"Zepto",     role:"Product Intern",      loc:"On-site", type:"Internship", L:"Z", bg:"#9b59b6", pay:"₹45K/mo",  link:"https://jobs.lever.co/zepto" },
  { id:8, co:"Infosys",   role:"Graduate Engineer",   loc:"On-site", type:"Full-time",  L:"I", bg:"#007CC3", pay:"₹6.5 LPA", link:"https://career.infosys.com/apply" },
];
const RES = [
  { id:1, title:"DSA Interview Bible",  type:"PDF",   tag:"Interview Prep",  em:"📕", pages:142 },
  { id:2, title:"System Design Notes",  type:"Notes", tag:"CS Fundamentals", em:"📗", pages:88  },
  { id:3, title:"React Complete Guide", type:"Link",  tag:"Frontend",        em:"🔵", pages:null },
  { id:4, title:"Python Cheatsheet",    type:"PDF",   tag:"Python",          em:"📘", pages:24  },
  { id:5, title:"SQL Mastery Notes",    type:"Notes", tag:"Database",        em:"📙", pages:56  },
  { id:6, title:"OS Quick Reference",   type:"PDF",   tag:"CS Fundamentals", em:"📒", pages:38  },
];
const SERIES = [
  { id:1, title:"Python in 15 Days",  desc:"Zero to project-ready. Syntax, OOP, real apps.",        days:15, icon:"🐍", accent:"#d97706",
    playlist:"https://www.youtube.com/@KaabilBano",
    videos:[{day:1,title:"Setup & Basics",vid:"kqtD5dpn9C8"},{day:2,title:"Variables & Types",vid:"gfDE2a7MKjA"},{day:3,title:"Loops & Conditions",vid:"6iF8Xb7Z3wQ"}] },
  { id:2, title:"DSA for Interviews", desc:"Every pattern to crack FAANG — arrays to graphs.",       days:30, icon:"🧩", accent:"#1a1a1a",
    playlist:"https://www.youtube.com/@KaabilBano",
    videos:[{day:1,title:"Arrays & Complexity",vid:"RBSGKlAvoiM"},{day:2,title:"Linked Lists",vid:"njTh_OwMljA"},{day:3,title:"Stacks & Queues",vid:"wjI1WNcIntg"}] },
  { id:3, title:"Web Dev Bootcamp",   desc:"HTML → CSS → JS → React. Build and deploy full stack.", days:21, icon:"🌐", accent:"#059669",
    playlist:"https://www.youtube.com/@KaabilBano",
    videos:[{day:1,title:"HTML Crash Course",vid:"qz0aGYrrlhU"},{day:2,title:"CSS Flexbox & Grid",vid:"1Rs2ND1ryYc"},{day:3,title:"JavaScript Basics",vid:"W6NZfCO5SIk"}] },
];
const LOC_C  = { Remote:{bg:"#dcfce7",tx:"#166534"}, Hybrid:{bg:"#fef9c3",tx:"#854d0e"}, "On-site":{bg:"#dbeafe",tx:"#1e3a8a"} };
const TYPE_C = { Internship:{bg:"#fef3c7",tx:"#92400e"}, "Full-time":{bg:"#e0f2fe",tx:"#075985"} };
const RES_C  = { PDF:{bg:"#fee2e2",tx:"#991b1b"}, Notes:{bg:"#fef3c7",tx:"#92400e"}, Link:{bg:"#dbeafe",tx:"#1e3a8a"} };

/* ════════════════════════════════════════════════════════════════
   AUTH MODAL
════════════════════════════════════════════════════════════════ */
function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name:"", email:"", password:"", confirm:"" });
  const [err, setErr] = useState("");
  const F = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const submit = ev => {
    ev.preventDefault(); setErr("");
    if (mode === "register") {
      if (!form.name.trim()) return setErr("Please enter your name.");
      if (form.password.length < 6) return setErr("Password must be at least 6 characters.");
      if (form.password !== form.confirm) return setErr("Passwords do not match.");
    }
    if (!form.email.includes("@")) return setErr("Enter a valid email.");
    onAuth({ name: form.name || form.email.split("@")[0], email: form.email });
    onClose();
  };
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(10,10,10,.6)",backdropFilter:"blur(8px)",zIndex:3000,display:"flex",alignItems:"center",justifyContent:"center",padding:20,animation:"bkdropIn .2s ease" }} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{ background:"#fff",borderRadius:24,width:"100%",maxWidth:440,padding:"36px 36px 28px",position:"relative",animation:"modalIn .3s cubic-bezier(.22,1,.36,1) both",boxShadow:"0 24px 80px rgba(0,0,0,.22)" }}>
        <button onClick={onClose} style={{ position:"absolute",top:18,right:18,width:32,height:32,borderRadius:8,border:"none",background:"#f5f4f2",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#888",fontSize:16 }}>✕</button>
        <div style={{ textAlign:"center",marginBottom:22 }}>
          <div style={{ fontSize:36,marginBottom:10 }}>🚀</div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif",fontSize:26,fontWeight:400,color:"#1a1a1a",letterSpacing:"-.5px",marginBottom:5 }}>{mode==="login"?"Welcome back":"Create account"}</h2>
          <p style={{ fontSize:13.5,fontWeight:300,color:"#888" }}>{mode==="login"?"Sign in to your Kaabil account.":"Join 8,500+ students on Kaabil."}</p>
        </div>
        <div style={{ display:"flex",borderBottom:"1.5px solid rgba(26,26,26,.1)",marginBottom:20 }}>
          {[["login","Sign In"],["register","Register"]].map(([m,l]) => (
            <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{ flex:1,padding:"10px",border:"none",background:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:mode===m?600:400,fontSize:14,color:mode===m?"#1a1a1a":"#999",borderBottom:mode===m?"2px solid #1a1a1a":"2px solid transparent",marginBottom:-1.5,transition:"all .2s" }}>{l}</button>
          ))}
        </div>
        <form onSubmit={submit} style={{ display:"flex",flexDirection:"column",gap:14 }}>
          {mode==="register"&&<div style={{ display:"flex",flexDirection:"column",gap:5 }}><label style={{ fontSize:12,fontWeight:600,color:"#555",textTransform:"uppercase",letterSpacing:".3px" }}>Full Name</label><input style={{ padding:"11px 14px",border:"1.5px solid rgba(26,26,26,.15)",borderRadius:10,background:"#fafafa",fontFamily:"'DM Sans',sans-serif",fontSize:14.5,color:"#1a1a1a",outline:"none" }} type="text" value={form.name} onChange={F("name")} placeholder="Atharva Patil" required /></div>}
          <div style={{ display:"flex",flexDirection:"column",gap:5 }}><label style={{ fontSize:12,fontWeight:600,color:"#555",textTransform:"uppercase",letterSpacing:".3px" }}>Email</label><input style={{ padding:"11px 14px",border:"1.5px solid rgba(26,26,26,.15)",borderRadius:10,background:"#fafafa",fontFamily:"'DM Sans',sans-serif",fontSize:14.5,color:"#1a1a1a",outline:"none" }} type="email" value={form.email} onChange={F("email")} placeholder="you@college.edu" required /></div>
          <div style={{ display:"flex",flexDirection:"column",gap:5 }}><label style={{ fontSize:12,fontWeight:600,color:"#555",textTransform:"uppercase",letterSpacing:".3px" }}>Password</label><input style={{ padding:"11px 14px",border:"1.5px solid rgba(26,26,26,.15)",borderRadius:10,background:"#fafafa",fontFamily:"'DM Sans',sans-serif",fontSize:14.5,color:"#1a1a1a",outline:"none" }} type="password" value={form.password} onChange={F("password")} placeholder="••••••••" required /></div>
          {mode==="register"&&<div style={{ display:"flex",flexDirection:"column",gap:5 }}><label style={{ fontSize:12,fontWeight:600,color:"#555",textTransform:"uppercase",letterSpacing:".3px" }}>Confirm Password</label><input style={{ padding:"11px 14px",border:"1.5px solid rgba(26,26,26,.15)",borderRadius:10,background:"#fafafa",fontFamily:"'DM Sans',sans-serif",fontSize:14.5,color:"#1a1a1a",outline:"none" }} type="password" value={form.confirm} onChange={F("confirm")} placeholder="••••••••" required /></div>}
          {err&&<p style={{ fontSize:13,color:"#dc2626",background:"#fef2f2",borderRadius:8,padding:"9px 12px" }}>{err}</p>}
          <button type="submit" style={{ marginTop:6,padding:14,border:"none",cursor:"pointer",background:"#1a1a1a",color:"#edecea",fontFamily:"'DM Sans',sans-serif",fontSize:14.5,fontWeight:500,borderRadius:12,transition:"background .2s" }}>
            {mode==="login"?"Sign In →":"Create Account →"}
          </button>
        </form>
        <div style={{ display:"flex",alignItems:"center",gap:12,margin:"18px 0" }}>
          <div style={{ flex:1,height:1,background:"rgba(26,26,26,.1)" }}/><span style={{ fontSize:12,color:"#bbb" }}>or</span><div style={{ flex:1,height:1,background:"rgba(26,26,26,.1)" }}/>
        </div>
        <button style={{ width:"100%",padding:12,border:"1.5px solid rgba(26,26,26,.12)",borderRadius:12,background:"#fff",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:14,color:"#555",display:"flex",alignItems:"center",justifyContent:"center",gap:10,transition:"border-color .2s" }}>
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   PROFILE DROPDOWN
════════════════════════════════════════════════════════════════ */
function ProfileDropdown({ user, onLogout, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [onClose]);
  return (
    <div ref={ref} style={{ position:"absolute",top:"calc(100% + 10px)",right:0,width:240,background:"#fff",borderRadius:16,border:"1px solid rgba(26,26,26,.08)",boxShadow:"0 8px 40px rgba(26,26,26,.14)",padding:6,zIndex:1000,animation:"modalIn .25s ease both" }}>
      <div style={{ display:"flex",alignItems:"center",gap:10,padding:"14px 12px 10px" }}>
        <div style={{ width:38,height:38,borderRadius:10,background:"#1a1a1a",display:"flex",alignItems:"center",justifyContent:"center",color:"#edecea",fontWeight:700,fontSize:16,flexShrink:0 }}>{user.name[0].toUpperCase()}</div>
        <div><div style={{ fontWeight:600,fontSize:13.5,color:"#1a1a1a" }}>{user.name}</div><div style={{ fontSize:11.5,color:"#aaa",marginTop:1 }}>{user.email}</div></div>
      </div>
      <div style={{ height:1,background:"rgba(26,26,26,.07)",margin:"4px 0" }} />
      {[["👤","My Profile"],["📚","My Resources"],["💼","Applied Jobs"],["⚙️","Settings"]].map(([ic,l]) => (
        <button key={l} onClick={onClose} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px",border:"none",background:"transparent",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,color:"#444",borderRadius:10,width:"100%",textAlign:"left",transition:"background .15s" }} onMouseEnter={e=>e.currentTarget.style.background="#f5f4f2"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><span style={{ fontSize:16 }}>{ic}</span>{l}</button>
      ))}
      <div style={{ height:1,background:"rgba(26,26,26,.07)",margin:"4px 0" }} />
      <button onClick={()=>{onLogout();onClose();}} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px",border:"none",background:"transparent",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,color:"#dc2626",borderRadius:10,width:"100%",textAlign:"left",transition:"background .15s" }} onMouseEnter={e=>e.currentTarget.style.background="#fef2f2"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>Sign Out</button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   FLOATING SHAPE — parallax orb/blob
════════════════════════════════════════════════════════════════ */
function FloatShape({ size, color, top, left, blur = 80, opacity = 0.18, depth = 1, delay = "0s" }) {
  const mouse = useMouse();
  return (
    <div style={{
      position:"absolute", width:size, height:size, borderRadius:"50%",
      background:color, filter:`blur(${blur}px)`, opacity,
      top, left, pointerEvents:"none",
      transform:`translate(${mouse.x * 28 * depth}px, ${mouse.y * 28 * depth}px)`,
      transition:"transform .8s cubic-bezier(.22,1,.36,1)",
      animation:`floatY ${3 + depth}s ease-in-out infinite ${delay}`,
    }} />
  );
}

/* ════════════════════════════════════════════════════════════════
   HERO GEOMETRIC SHAPES (like Outcrowd 3D objects)
════════════════════════════════════════════════════════════════ */
function HeroShapes({ mouse }) {
  const shapes = [
    { type:"circle",   size:180, top:"10%",  right:"8%",  color:"rgba(26,26,26,.06)",  rotate:0,   depth:1.4, delay:"0s"   },
    { type:"circle",   size:90,  top:"55%",  right:"28%", color:"rgba(26,26,26,.08)",  rotate:0,   depth:0.8, delay:".4s"  },
    { type:"square",   size:60,  top:"20%",  right:"32%", color:"rgba(26,26,26,.07)",  rotate:25,  depth:1.2, delay:".2s"  },
    { type:"ring",     size:120, top:"65%",  right:"10%", color:"rgba(26,26,26,.1)",   rotate:0,   depth:0.6, delay:".6s"  },
    { type:"triangle", size:80,  top:"75%",  right:"38%", color:"rgba(26,26,26,.06)",  rotate:12,  depth:1.0, delay:".3s"  },
    { type:"square",   size:40,  top:"40%",  right:"5%",  color:"rgba(26,26,26,.09)",  rotate:45,  depth:1.6, delay:".1s"  },
    { type:"circle",   size:50,  top:"30%",  right:"18%", color:"rgba(217,119,6,.2)",  rotate:0,   depth:0.9, delay:".5s"  },
    { type:"square",   size:28,  top:"82%",  right:"22%", color:"rgba(5,150,105,.2)",  rotate:15,  depth:1.1, delay:".7s"  },
  ];
  return (
    <div style={{ position:"absolute",inset:0,pointerEvents:"none",overflow:"hidden" }}>
      {shapes.map((s,i) => {
        const tx = mouse.x * 36 * s.depth;
        const ty = mouse.y * 36 * s.depth;
        const base = {
          position:"absolute", top:s.top, right:s.right,
          transform:`translate(${tx}px,${ty}px) rotate(${s.rotate}deg)`,
          transition:"transform .9s cubic-bezier(.22,1,.36,1)",
          animation:`floatY ${3.5+i*.3}s ease-in-out infinite ${s.delay}`,
        };
        if (s.type==="circle") return <div key={i} style={{ ...base, width:s.size, height:s.size, borderRadius:"50%", background:s.color }} />;
        if (s.type==="square") return <div key={i} style={{ ...base, width:s.size, height:s.size, borderRadius:"20%", background:s.color }} />;
        if (s.type==="ring")   return <div key={i} style={{ ...base, width:s.size, height:s.size, borderRadius:"50%", border:`3px solid ${s.color}`, background:"transparent" }} />;
        if (s.type==="triangle") return (
          <div key={i} style={{ ...base, width:0, height:0, borderLeft:`${s.size/2}px solid transparent`, borderRight:`${s.size/2}px solid transparent`, borderBottom:`${s.size}px solid ${s.color}`, background:"transparent", filter:"none" }} />
        );
        return null;
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   STAT CARD  (Outcrowd-style metric widgets)
════════════════════════════════════════════════════════════════ */
function StatWidget({ icon, label, end, suffix, color, delay }) {
  const [ref, v] = useInView();
  const val = useCountUp(end, v);
  return (
    <div ref={ref} style={{
      opacity: v?1:0, transform: v?"none":"translateY(32px) scale(.95)",
      transition:`opacity .7s cubic-bezier(.22,1,.36,1) ${delay}s, transform .7s cubic-bezier(.22,1,.36,1) ${delay}s`,
      background:"#fff", borderRadius:20, padding:"28px 24px",
      border:"1px solid rgba(26,26,26,.07)", boxShadow:"0 2px 12px rgba(26,26,26,.05)",
      display:"flex", flexDirection:"column", gap:10,
      transition2:"box-shadow .2s, transform .2s",
    }}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px)";e.currentTarget.style.boxShadow="0 18px 48px rgba(26,26,26,.12)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform=v?"none":"translateY(32px)";e.currentTarget.style.boxShadow="0 2px 12px rgba(26,26,26,.05)";}}
    >
      <div style={{ width:44,height:44,borderRadius:12,background:color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22 }}>{icon}</div>
      <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:40,fontWeight:400,color:"#1a1a1a",letterSpacing:"-2px",lineHeight:1 }}>
        {val.toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize:11,fontWeight:600,letterSpacing:"2px",textTransform:"uppercase",color:"#bbb" }}>{label}</div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   JOB CARD
════════════════════════════════════════════════════════════════ */
function JobCard({ j, delay = 0 }) {
  const lc = LOC_C[j.loc]   || {bg:"#f3f4f6",tx:"#6b7280"};
  const tc = TYPE_C[j.type] || {bg:"#f3f4f6",tx:"#6b7280"};
  const [hov, setHov] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
        style={{ background:"#fff", padding:"22px", borderRadius:20,
          border:`1px solid ${hov?"rgba(26,26,26,.18)":"rgba(26,26,26,.07)"}`,
          boxShadow: hov?"0 16px 48px rgba(26,26,26,.13)":"0 2px 10px rgba(26,26,26,.05)",
          transform: hov?"translateY(-6px)":"none",
          transition:"all .28s cubic-bezier(.22,1,.36,1)",
          cursor:"pointer",
        }}
      >
        <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:14 }}>
          <div style={{ width:44,height:44,background:j.bg,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:17,borderRadius:12,flexShrink:0,boxShadow:`0 4px 14px ${j.bg}55` }}>{j.L}</div>
          <div>
            <div style={{ fontWeight:600,fontSize:14,color:"#1a1a1a" }}>{j.co}</div>
            <div style={{ fontSize:12.5,color:"#999",marginTop:1 }}>{j.role}</div>
          </div>
        </div>
        <div style={{ display:"flex",gap:6,flexWrap:"wrap",margin:"0 0 14px" }}>
          <span style={{ ...lc,display:"inline-flex",alignItems:"center",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{j.loc}</span>
          <span style={{ ...tc,display:"inline-flex",alignItems:"center",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{j.type}</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <span style={{ fontSize:13,color:"#777",fontWeight:500 }}>{j.pay}</span>
          <a href={j.link} target="_blank" rel="noopener noreferrer" style={{
            display:"inline-flex",alignItems:"center",gap:6,
            padding:"8px 18px",background:"#1a1a1a",color:"#edecea",
            textDecoration:"none",fontSize:12.5,fontWeight:500,
            borderRadius:10,transition:"background .2s",
          }} onMouseEnter={e=>e.currentTarget.style.background="#333"} onMouseLeave={e=>e.currentTarget.style.background="#1a1a1a"}>
            apply →
          </a>
        </div>
      </div>
    </Reveal>
  );
}

/* ════════════════════════════════════════════════════════════════
   MARQUEE TICKER
════════════════════════════════════════════════════════════════ */
function Ticker({ items }) {
  return (
    <div style={{ overflow:"hidden",whiteSpace:"nowrap",background:"#1a1a1a",padding:"14px 0",width:"100%" }}>
      <div style={{ display:"inline-flex",gap:0,animation:"ticker 22s linear infinite" }}>
        {[...items,...items].map((item,i) => (
          <span key={i} style={{ fontSize:13,fontWeight:500,letterSpacing:"1.5px",textTransform:"uppercase",color:"rgba(255,255,255,.5)",padding:"0 28px",borderRight:"1px solid rgba(255,255,255,.1)" }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   MINI CHART  (SVG line chart for stats section)
════════════════════════════════════════════════════════════════ */
function MiniChart({ data, color, height = 80 }) {
  const [ref, v] = useInView();
  const w = 240;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((d,i) => {
    const x = (i/(data.length-1))*w;
    const y = height - ((d-min)/(max-min))*(height-20) - 10;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg ref={ref} width={w} height={height} style={{ overflow:"visible" }}>
      <defs>
        <linearGradient id={`g${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".25"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${pts} ${w},${height}`} fill={`url(#g${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{ strokeDasharray:600, strokeDashoffset: v?0:600, transition:"stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1) .3s" }}
      />
      {data.map((d,i) => {
        const x = (i/(data.length-1))*w;
        const y = height - ((d-min)/(max-min))*(height-20) - 10;
        return <circle key={i} cx={x} cy={y} r={v?4:0} fill={color} style={{ transition:`r .3s ease ${.3+i*.1}s` }} />;
      })}
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════════
   ROOT APP
════════════════════════════════════════════════════════════════ */
export default function App() {
  const mouse       = useMouse();
  const [tab, setTab]           = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [jobFilter, setFilter]  = useState("All");
  const [liked, setLiked]       = useState({2:true,4:true});
  const [user, setUser]         = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showDrop, setShowDrop] = useState(false);
  const [activeSeries, setActiveSeries] = useState(null);

  const refs = {
    hero:      useRef(null),
    dashboard: useRef(null),
    jobs:      useRef(null),
    resources: useRef(null),
    series:    useRef(null),
    profile:   useRef(null),
  };

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive:true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const ids = ["hero","dashboard","jobs","resources","series","profile"];
    const fn = () => {
      const y = window.scrollY + 80;
      for (let i = ids.length-1; i >= 0; i--) {
        const el = refs[ids[i]].current;
        if (el && el.offsetTop <= y) { setTab(ids[i]); break; }
      }
    };
    window.addEventListener("scroll", fn, { passive:true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const go = id => refs[id]?.current?.scrollIntoView({ behavior:"smooth", block:"start" });

  const shownJobs = jobFilter==="All" ? JOBS
    : ["Remote","Hybrid","On-site"].includes(jobFilter)
      ? JOBS.filter(j=>j.loc===jobFilter) : JOBS.filter(j=>j.type===jobFilter);
  const openSeries = SERIES.find(s=>s.id===activeSeries);

  return (
    <>
      <style>{CSS}</style>

      {showAuth && <AuthModal onClose={()=>setShowAuth(false)} onAuth={u=>setUser(u)} />}

      {/* ══ NAV ══ */}
      <nav className={`nav${scrolled?" nav--scrolled":""}`}>
        <button className="nav-logo" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>
          kaabil<sup>™</sup>
        </button>
        <div className="nav-links">
          {[["dashboard","Dashboard"],["jobs","Jobs"],["resources","Resources"],["series","Series"],["profile","Profile"]].map(([id,lbl]) => (
            <button key={id} className={`nav-link${tab===id?" nav-link--on":""}`} onClick={()=>go(id)}>{lbl}</button>
          ))}
        </div>
        <div className="nav-right">
          <button className="nav-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
          <a href="https://www.instagram.com/kaabil.engineer/" target="_blank" rel="noopener noreferrer" className="nav-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
          {user ? (
            <div style={{ position:"relative" }}>
              <button className="nav-avatar" onClick={()=>setShowDrop(p=>!p)}>
                <span className="nav-avatar-dot">{user.name[0].toUpperCase()}</span>
                <span className="nav-avatar-name">{user.name.split(" ")[0]}</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ opacity:.4 }}><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              {showDrop && <ProfileDropdown user={user} onLogout={()=>setUser(null)} onClose={()=>setShowDrop(false)} />}
            </div>
          ) : (
            <div style={{ display:"flex",gap:8 }}>
              <button className="nav-login" onClick={()=>setShowAuth(true)}>Sign In</button>
              <button className="nav-register" onClick={()=>setShowAuth(true)}>Register</button>
            </div>
          )}
        </div>
      </nav>

      {/* ══ HERO ══ */}
      <section ref={refs.hero} className="hero-section">
        {/* Animated background blobs */}
        <FloatShape size={500} color="rgba(217,119,6,.12)"  top="-10%" left="-8%"  blur={100} depth={0.6} delay="0s" />
        <FloatShape size={400} color="rgba(26,26,26,.06)"   top="30%"  left="60%"  blur={80}  depth={1.2} delay=".5s" />
        <FloatShape size={300} color="rgba(5,150,105,.1)"   top="60%"  left="10%"  blur={80}  depth={0.8} delay=".3s" />
        <FloatShape size={200} color="rgba(26,26,26,.08)"   top="70%"  left="75%"  blur={60}  depth={1.4} delay=".7s" />

        {/* Floating geometric shapes (right side parallax) */}
        <HeroShapes mouse={mouse} />

        {/* Dot grid texture */}
        <div style={{ position:"absolute",inset:0,opacity:.04,backgroundImage:"radial-gradient(circle,#1a1a1a 1px,transparent 1px)",backgroundSize:"32px 32px",pointerEvents:"none" }} />

        <div className="hero-inner">
          {/* Left: text */}
          <div className="hero-text">
            <div className="hero-eyebrow s1">
              <span className="hero-eyebrow-dot" />
              Educational Influencer · AI/ML Engineer 
            </div>

            <h1 className="hero-heading s2">
              Become<br/>
              <span className="hero-heading-em">Kaabil.</span>
            </h1>

            <p className="hero-desc s3">
              Helping 400K+ engineering students crack placements,
              build real projects and grow their careers through
              honest, no-fluff content.
            </p>

            <div className="hero-stats s4">
              {[["409K+","Followers"],["400K+","Placed"],["120+","Jobs"],["~4K","YouTube"]].map(([n,l]) => (
                <div key={l} className="hero-stat">
                  <span className="hero-stat-n">{n}</span>
                  <span className="hero-stat-l">{l}</span>
                </div>
              ))}
            </div>

            <div className="hero-btns s5">
              <button className="btn-primary" onClick={()=>go("dashboard")}>
                Explore Platform
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>
              <button className="btn-ghost-hero" onClick={()=>go("series")}>Watch Series</button>
            </div>

            <div className="hero-socials s6">
              {[["📸 Instagram","https://www.instagram.com/kaabil.engineer/"],["▶ YouTube","https://www.youtube.com/@KaabilBano"],["💼 LinkedIn","https://www.linkedin.com/in/iamatharvapatil"]].map(([l,h]) => (
                <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="hero-social-chip">{l}</a>
              ))}
            </div>
          </div>

          {/* Right: photo + floating cards */}
          <div className="hero-visual s7">
            <div className="hero-photo-frame">
              <img src={PHOTO} alt="Kaabil Engineer" className="hero-photo-img" />
              <div className="hero-photo-ring hero-photo-ring-1" />
              <div className="hero-photo-ring hero-photo-ring-2" />
            </div>

            {/* Floating stat cards */}
            <div className="hero-float-card hero-float-card--tl" style={{ animation:"floatCard 4s ease-in-out infinite" }}>
              <span style={{ fontSize:20 }}>🎓</span>
              <div>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:20,fontWeight:400,color:"#1a1a1a",letterSpacing:"-0.5px" }}>8,500+</div>
                <div style={{ fontSize:11,fontWeight:600,letterSpacing:"1.5px",textTransform:"uppercase",color:"#aaa" }}>Students</div>
              </div>
            </div>
            <div className="hero-float-card hero-float-card--br" style={{ animation:"floatCard 4s ease-in-out infinite .6s" }}>
              <span style={{ fontSize:20 }}>💼</span>
              <div>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:20,fontWeight:400,color:"#1a1a1a",letterSpacing:"-0.5px" }}>120+</div>
                <div style={{ fontSize:11,fontWeight:600,letterSpacing:"1.5px",textTransform:"uppercase",color:"#aaa" }}>Jobs Listed</div>
              </div>
            </div>
            <div className="hero-float-card hero-float-card--bl" style={{ animation:"floatCard 4s ease-in-out infinite 1.2s" }}>
              <span style={{ fontSize:20 }}>⭐</span>
              <div>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:20,fontWeight:400,color:"#1a1a1a",letterSpacing:"-0.5px" }}>409K</div>
                <div style={{ fontSize:11,fontWeight:600,letterSpacing:"1.5px",textTransform:"uppercase",color:"#aaa" }}>Followers</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll-hint" onClick={()=>go("dashboard")}>
          <div className="hero-scroll-mouse"><div className="hero-scroll-dot" /></div>
          <span>scroll to explore</span>
        </div>
      </section>

      {/* ══ TICKER ══ */}
      <Ticker items={["Jobs","Resources","Series","Placements","DSA","System Design","Full Stack","React","Python","Interview Prep","Kaabil Engineer"]} />

      {/* ══ DASHBOARD ══ */}
      <section ref={refs.dashboard} className="section">
        <div className="section-inner">
          {/* Section header */}
          <Reveal>
            <div className="section-tag">DASHBOARD</div>
            <h2 className="section-title">Your career hub.<br/><em>All in one place.</em></h2>
            <p className="section-sub">Everything you need to crack placements and grow — beautifully organised.</p>
          </Reveal>

          {/* Stats grid — Outcrowd style metric cards */}
          <div className="stats-grid">
            <StatWidget icon="💼" label="Job Listings"  end={120}  suffix="+" color="#d97706" delay={0}    />
            <StatWidget icon="📚" label="Resources"     end={85}   suffix="+" color="#059669" delay={.1}   />
            <StatWidget icon="🎬" label="Video Series"  end={12}   suffix=""  color="#1a1a1a" delay={.2}   />
            <StatWidget icon="🎓" label="Students"      end={8500} suffix="+" color="#7c3aed" delay={.3}   />
          </div>

          {/* Feature cards row */}
          <div className="feature-grid">
            {[
              { id:"jobs",      icon:"💼", title:"Job Board",  desc:"120+ openings. Hand-picked from top product companies, startups & MNCs.", accent:"#d97706" },
              { id:"resources", icon:"📚", title:"Resources",  desc:"PDFs, notes and interview prep material curated for engineers.", accent:"#059669" },
              { id:"series",    icon:"🎬", title:"Series",     desc:"Structured video courses. Follow day by day and build real skills.", accent:"#7c3aed" },
            ].map((c,i) => (
              <Reveal key={c.id} delay={i*.12}>
                <div className="feature-card" onClick={()=>go(c.id)}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-8px)";e.currentTarget.style.boxShadow="0 20px 56px rgba(26,26,26,.13)";}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 2px 12px rgba(26,26,26,.05)";}}>
                  <div className="feature-card-icon" style={{ background:c.accent+"18" }}>{c.icon}</div>
                  <h3 className="feature-card-title">{c.title}</h3>
                  <p className="feature-card-desc">{c.desc}</p>
                  <div className="feature-card-link" style={{ color:c.accent }}>Explore →</div>
                  <div className="feature-card-stripe" style={{ background:c.accent }} />
                </div>
              </Reveal>
            ))}
          </div>

          {/* Analytics widget row — like Outcrowd's chart section */}
          <div className="analytics-row">
            <Reveal delay={.05} style={{ flex:1 }}>
              <div className="analytics-card">
                <div className="analytics-card-head">
                  <div>
                    <div className="analytics-card-label">Placement Rate</div>
                    <div className="analytics-card-val">+<span style={{ fontFamily:"'DM Serif Display',serif",fontSize:42,letterSpacing:"-2px" }}>68</span>%</div>
                  </div>
                  <div className="analytics-badge analytics-badge--green">↑ 23% this month</div>
                </div>
                <MiniChart data={[20,35,28,52,44,68,60,75]} color="#059669" height={72} />
              </div>
            </Reveal>
            <Reveal delay={.15} style={{ flex:1 }}>
              <div className="analytics-card">
                <div className="analytics-card-head">
                  <div>
                    <div className="analytics-card-label">Community Growth</div>
                    <div className="analytics-card-val" style={{ color:"#d97706" }}>+<span style={{ fontFamily:"'DM Serif Display',serif",fontSize:42,letterSpacing:"-2px" }}>409</span>K</div>
                  </div>
                  <div className="analytics-badge analytics-badge--amber">↑ 12K new followers</div>
                </div>
                <MiniChart data={[120,180,150,260,300,350,380,409]} color="#d97706" height={72} />
              </div>
            </Reveal>
            <Reveal delay={.25} style={{ flex:"0 0 260px" }}>
              <div className="analytics-card" style={{ display:"flex",flexDirection:"column",justifyContent:"space-between" }}>
                <div className="analytics-card-label" style={{ marginBottom:16 }}>Quick Actions</div>
                {[{label:"Browse Jobs →",fn:()=>go("jobs")},{label:"Watch Series →",fn:()=>go("series")},{label:"Resources →",fn:()=>go("resources")}].map(a=>(
                  <button key={a.label} onClick={a.fn} className="quick-action-btn">{a.label}</button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Recent openings */}
          <div className="section-row" style={{ marginTop:52 }}>
            <Reveal><h2 className="section-title" style={{ marginBottom:0 }}>Recent Openings</h2></Reveal>
            <button className="text-link" onClick={()=>go("jobs")}>view all →</button>
          </div>
          <div className="grid-3" style={{ marginTop:20 }}>
            {JOBS.slice(0,3).map((j,i) => <JobCard key={j.id} j={j} delay={i*.09} />)}
          </div>
        </div>
      </section>

      {/* ══ JOBS ══ */}
      <section ref={refs.jobs} className="section section-alt">
        <div className="section-inner">
          <Reveal>
            <div className="section-tag">OPPORTUNITIES</div>
            <h2 className="section-title" style={{ marginTop:8 }}>Browse Jobs</h2>
            <p className="section-sub">Hand-picked openings from product companies, startups and MNCs.</p>
          </Reveal>
          <Reveal delay={.08}>
            <div className="filter-row">
              {["All","Internship","Full-time","Remote","Hybrid","On-site"].map(f=>(
                <button key={f} className={`chip-filter${jobFilter===f?" chip-filter--on":""}`} onClick={()=>setFilter(f)}>{f}</button>
              ))}
            </div>
          </Reveal>
          <div className="grid-4">
            {shownJobs.map((j,i)=><JobCard key={j.id} j={j} delay={i*.06} />)}
          </div>
        </div>
      </section>

      {/* ══ RESOURCES ══ */}
      <section ref={refs.resources} className="section">
        <div className="section-inner">
          <Reveal>
            <div className="section-tag">LEARNING MATERIAL</div>
            <h2 className="section-title" style={{ marginTop:8 }}>Resources</h2>
            <p className="section-sub">Everything you need to ace interviews and build real skills.</p>
          </Reveal>
          <div className="grid-3" style={{ marginTop:36 }}>
            {RES.map((r,i)=>{
              const rc = RES_C[r.type]||{bg:"#f3f4f6",tx:"#6b7280"};
              const [hov,setHov]=useState(false);
              return (
                <Reveal key={r.id} delay={i*.08}>
                  <div
                    onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
                    style={{ background:"#fff",padding:26,borderRadius:20,
                      border:`1px solid ${hov?"rgba(26,26,26,.15)":"rgba(26,26,26,.07)"}`,
                      boxShadow:hov?"0 16px 48px rgba(26,26,26,.12)":"0 2px 10px rgba(26,26,26,.05)",
                      transform:hov?"translateY(-6px)":"none",
                      transition:"all .28s cubic-bezier(.22,1,.36,1)",
                    }}
                  >
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14 }}>
                      <span style={{ fontSize:36 }}>{r.em}</span>
                      <button onClick={()=>setLiked(p=>({...p,[r.id]:!p[r.id]}))} style={{ background:liked[r.id]?"#fee2e2":"#f5f4f2",border:"none",borderRadius:9,width:34,height:34,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s" }} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.2)"} onMouseLeave={e=>e.currentTarget.style.transform=""}>{liked[r.id]?"❤️":"🤍"}</button>
                    </div>
                    <h3 style={{ fontFamily:"'DM Serif Display',serif",fontSize:19,fontWeight:400,color:"#1a1a1a",marginBottom:10 }}>{r.title}</h3>
                    <div style={{ display:"flex",gap:6,flexWrap:"wrap",marginBottom:16 }}>
                      <span style={{ ...rc,display:"inline-flex",alignItems:"center",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{r.type}</span>
                      <span style={{ background:"rgba(26,26,26,.07)",color:"#666",display:"inline-flex",alignItems:"center",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{r.tag}</span>
                      {r.pages&&<span style={{ background:"rgba(26,26,26,.07)",color:"#aaa",display:"inline-flex",alignItems:"center",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{r.pages}p</span>}
                    </div>
                    <div style={{ display:"flex",gap:8 }}>
                      <button style={{ flex:1,padding:"9px 16px",border:"1.5px solid rgba(26,26,26,.15)",background:"transparent",color:"#1a1a1a",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,borderRadius:10,transition:"border-color .2s" }} onMouseEnter={e=>e.currentTarget.style.borderColor="#1a1a1a"} onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(26,26,26,.15)"}>View</button>
                      {r.type==="PDF"&&<button style={{ flex:1,padding:"9px 16px",border:"none",background:"#1a1a1a",color:"#edecea",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,borderRadius:10,transition:"background .2s" }} onMouseEnter={e=>e.currentTarget.style.background="#333"} onMouseLeave={e=>e.currentTarget.style.background="#1a1a1a"}>Download</button>}
                      {r.type==="Link"&&<button style={{ flex:1,padding:"9px 16px",border:"none",background:"#1a1a1a",color:"#edecea",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,borderRadius:10,transition:"background .2s" }} onMouseEnter={e=>e.currentTarget.style.background="#333"} onMouseLeave={e=>e.currentTarget.style.background="#1a1a1a"}>Open</button>}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ SERIES ══ */}
      <section ref={refs.series} className="section section-alt">
        <div className="section-inner">
          <Reveal>
            <div className="section-tag">VIDEO SERIES</div>
            <h2 className="section-title" style={{ marginTop:8 }}>Learning Series</h2>
            <p className="section-sub">Structured courses with real YouTube videos. Click a card to watch.</p>
          </Reveal>

          <div className="grid-3" style={{ marginTop:36 }}>
            {SERIES.map((s,i)=>(
              <Reveal key={s.id} delay={i*.1}>
                <div
                  className={`series-card${activeSeries===s.id?" series-card--open":""}`}
                  onClick={()=>setActiveSeries(activeSeries===s.id?null:s.id)}
                >
                  <div className="series-card-top" style={{ background:`linear-gradient(135deg,${s.accent}18,${s.accent}06)` }}>
                    <span className="series-icon">{s.icon}</span>
                    <div style={{ display:"flex",gap:8 }}>
                      <span style={{ background:`${s.accent}22`,color:s.accent,display:"inline-flex",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{s.days} Days</span>
                      <span style={{ background:"rgba(26,26,26,.07)",color:"#666",display:"inline-flex",padding:"4px 12px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>{s.videos.length} Videos</span>
                    </div>
                  </div>
                  <div style={{ padding:"22px 26px 26px" }}>
                    <h3 style={{ fontFamily:"'DM Serif Display',serif",fontSize:22,fontWeight:400,color:"#1a1a1a",marginBottom:8 }}>{s.title}</h3>
                    <p style={{ fontSize:13.5,fontWeight:300,color:"#999",lineHeight:1.7,marginBottom:18 }}>{s.desc}</p>
                    <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                      <div style={{ flex:1,height:4,background:"rgba(26,26,26,.1)",borderRadius:100,overflow:"hidden" }}>
                        <div style={{ height:"100%",width:"20%",background:s.accent,borderRadius:100 }} />
                      </div>
                      <span style={{ color:s.accent,fontWeight:600,fontSize:13.5 }}>{activeSeries===s.id?"Close ↑":"Watch →"}</span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {openSeries && (
            <Reveal>
              <div className="series-player">
                <div className="series-player-head">
                  <span style={{ fontSize:32 }}>{openSeries.icon}</span>
                  <div style={{ flex:1,minWidth:0 }}>
                    <h3 style={{ fontFamily:"'DM Serif Display',serif",fontSize:22,fontWeight:400,color:"#1a1a1a" }}>{openSeries.title}</h3>
                    <p style={{ fontSize:13,fontWeight:300,color:"#999",marginTop:3 }}>{openSeries.desc} · {openSeries.days} days</p>
                  </div>
                  <a href={openSeries.playlist} target="_blank" rel="noopener noreferrer" style={{ display:"inline-flex",alignItems:"center",gap:7,padding:"9px 18px",background:"#1a1a1a",color:"#edecea",textDecoration:"none",fontSize:12.5,fontWeight:500,borderRadius:10 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.97C18.88 4 12 4 12 4s-6.88 0-8.59.45A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.97C5.12 20 12 20 12 20s6.88 0 8.59-.45a2.78 2.78 0 0 0 1.95-1.97A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon fill="#edecea" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
                    Full Playlist
                  </a>
                  <button onClick={()=>setActiveSeries(null)} style={{ width:32,height:32,borderRadius:8,border:"none",background:"#f0eeeb",cursor:"pointer",fontSize:14,color:"#888",display:"flex",alignItems:"center",justifyContent:"center",transition:"background .2s" }} onMouseEnter={e=>e.currentTarget.style.background="#e0deda"} onMouseLeave={e=>e.currentTarget.style.background="#f0eeeb"}>✕</button>
                </div>
                {openSeries.videos.map(v=>(
                  <div key={v.day} style={{ borderTop:"1px solid rgba(26,26,26,.07)" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:12,padding:"14px 26px",background:"#fafafa",flexWrap:"wrap" }}>
                      <span style={{ padding:"4px 14px",borderRadius:100,background:openSeries.accent,color:"#fff",fontSize:12,fontWeight:700 }}>Day {v.day}</span>
                      <span style={{ fontFamily:"'DM Serif Display',serif",fontSize:17,fontWeight:400,color:"#1a1a1a" }}>{v.title}</span>
                      <span style={{ marginLeft:"auto",background:"rgba(26,26,26,.07)",color:"#666",display:"inline-flex",padding:"3px 10px",fontSize:11.5,fontWeight:600,borderRadius:100 }}>Available</span>
                    </div>
                    <div style={{ width:"100%",aspectRatio:"16/9",background:"#000" }}>
                      <iframe src={`https://www.youtube.com/embed/${v.vid}?rel=0&modestbranding=1`} title={v.title} frameBorder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowFullScreen style={{ width:"100%",height:"100%",display:"block",minHeight:300 }} />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ══ PROFILE ══ */}
      <section ref={refs.profile} className="section">
        <div className="section-inner">
          <Reveal>
            <div className="section-tag">ABOUT</div>
            <h2 className="section-title" style={{ marginTop:8 }}>Kaabil Engineer</h2>
            <p className="section-sub">Educational content creator. Engineer. Helping students become industry-ready.</p>
          </Reveal>

          {!user && (
            <Reveal delay={.08}>
              <div className="join-banner">
                <div className="join-banner-shapes">
                  {["40px","60px","30px"].map((s,i)=><div key={i} style={{ width:s,height:s,borderRadius:"50%",background:"rgba(255,255,255,.07)",position:"absolute",top:i*20+10,right:i*30+20 }} />)}
                </div>
                <div style={{ position:"relative",zIndex:1 }}>
                  <h3 style={{ fontFamily:"'DM Serif Display',serif",fontSize:24,fontWeight:400,color:"#fff",marginBottom:8 }}>Join the Kaabil community</h3>
                  <p style={{ fontSize:13.5,fontWeight:300,color:"rgba(255,255,255,.5)",maxWidth:480 }}>Sign in to track applied jobs, save resources and access your personalised dashboard.</p>
                </div>
                <button className="btn-primary btn-primary--light" style={{ flexShrink:0,position:"relative",zIndex:1 }} onClick={()=>setShowAuth(true)}>
                  Sign In / Register
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </button>
              </div>
            </Reveal>
          )}

          <div className="profile-grid" style={{ marginTop:36 }}>
            <Reveal delay={.1}>
              <div className="profile-card">
                <div className="profile-avatar">KE</div>
                <h3 style={{ fontFamily:"'DM Serif Display',serif",fontSize:22,fontWeight:400,color:"#1a1a1a",marginBottom:4 }}>Kaabil Engineer</h3>
                <p style={{ fontSize:13,fontWeight:300,color:"#888",marginBottom:3 }}>B.Tech · AI & ML · Graduated</p>
                <p style={{ fontSize:12.5,color:"#bbb",marginBottom:0 }}>📍 Kolhapur, Maharashtra</p>
                <div style={{ height:1,background:"rgba(26,26,26,.1)",margin:"20px 0" }} />
                <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
                  {[{l:"Instagram",ic:"📸",h:"https://www.instagram.com/kaabil.engineer/",v:"@kaabil.engineer"},{l:"YouTube",ic:"▶",h:"https://www.youtube.com/@KaabilBano",v:"@KaabilBano"},{l:"LinkedIn",ic:"💼",h:"https://www.linkedin.com/in/iamatharvapatil",v:"Atharva Patil"},{l:"GitHub",ic:"🐙",h:"#",v:"kaabil-engineer"}].map(x=>(
                    <div key={x.l} style={{ display:"flex",alignItems:"center",gap:11 }}>
                      <span style={{ fontSize:17 }}>{x.ic}</span>
                      <div>
                        <div style={{ fontSize:9.5,fontWeight:600,letterSpacing:"1.5px",textTransform:"uppercase",color:"#bbb" }}>{x.l}</div>
                        <a href={x.h} target="_blank" rel="noopener noreferrer" style={{ fontSize:13,color:"#1a1a1a",textDecoration:"none",transition:"opacity .2s" }} onMouseEnter={e=>e.currentTarget.style.opacity=".5"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>{x.v}</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
              <Reveal delay={.14}>
                <div className="about-card">
                  <h4 className="card-title">About</h4>
                  <p className="about-text">Final year AI & ML student placed at a top product startup. I document my journey — the interview preparation, the DSA grind, the project building — so every student can follow a clear path to their dream job.</p>
                  <p className="about-text" style={{ marginTop:14 }}>With 409K+ Instagram followers and a growing YouTube community, I create content that is honest, practical and free from fluff. Join the community and become <em>Kaabil</em>.</p>
                </div>
              </Reveal>
              <Reveal delay={.18}>
                <div className="about-card">
                  <h4 className="card-title">Specialisations</h4>
                  <div style={{ display:"flex",flexWrap:"wrap",gap:8,marginTop:12 }}>
                    {["Full Stack Development","DSA & CP","Content Creation","System Design","Interview Prep","React · Node.js · Python","SQL · MongoDB","AWS · Docker"].map(s=>(
                      <span key={s} style={{ padding:"6px 16px",background:"rgba(26,26,26,.07)",fontSize:12,color:"#555",borderRadius:100 }}>{s}</span>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={.22}>
                <div className="about-card about-card--dark">
                  <h4 className="card-title" style={{ color:"#fff" }}>By the Numbers</h4>
                  <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:20,marginTop:16 }}>
                    {[["409K+","Instagram Followers"],["400+","Students Placed"],["~4K","YouTube Subscribers"],["120+","Jobs Listed"]].map(([n,l])=>(
                      <div key={l}>
                        <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:30,fontWeight:400,color:"#fff",letterSpacing:"-1px" }}>{n}</div>
                        <div style={{ fontSize:9.5,fontWeight:500,letterSpacing:"1.8px",textTransform:"uppercase",color:"rgba(255,255,255,.28)",marginTop:2 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="footer">
        <Reveal>
          <div className="footer-inner">
            <div>
              <span className="footer-logo">kaabil<sup>™</sup></span>
              <p className="footer-sub">Building India's student career platform.</p>
            </div>
            <div className="footer-links">
              {[["Instagram","https://www.instagram.com/kaabil.engineer/"],["YouTube","https://www.youtube.com/@KaabilBano"],["LinkedIn","https://www.linkedin.com/in/iamatharvapatil"],["GitHub","#"]].map(([l,h])=>(
                <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="footer-link">{l}</a>
              ))}
            </div>
            <p className="footer-copy">© 2025 Kaabil Engineer. All rights reserved.</p>
          </div>
        </Reveal>
      </footer>
    </>
  );
}

/* ════════════════════════════════════════════════════════════════
   CSS
════════════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,200;0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;width:100%;overflow-x:hidden;}
body{font-family:'DM Sans',sans-serif;background:#edecea;color:#1a1a1a;-webkit-font-smoothing:antialiased;width:100%;overflow-x:hidden;margin:0;}
#root{width:100%;overflow-x:hidden;}
::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-thumb{background:#1a1a1a;}

/* ── KEYFRAMES ── */
@keyframes floatY    {0%,100%{transform:translateY(0);}50%{transform:translateY(-14px);}}
@keyframes floatCard {0%,100%{transform:translateY(0) rotate(-1deg);}50%{transform:translateY(-10px) rotate(1deg);}}
@keyframes fadeUp    {from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
@keyframes ticker    {0%{transform:translateX(0);}100%{transform:translateX(-50%);}}
@keyframes scrollDot {0%,100%{opacity:1;transform:translateY(0);}50%{opacity:.3;transform:translateY(8px);}}
@keyframes ringPulse {0%{transform:scale(1);opacity:.6;}100%{transform:scale(1.35);opacity:0;}}
@keyframes bkdropIn  {from{opacity:0;}to{opacity:1;}}
@keyframes modalIn   {from{opacity:0;transform:translateY(24px) scale(.97);}to{opacity:1;transform:none;}}

/* ── STAGGER ── */
.s1{animation:fadeUp .65s ease .08s both;}
.s2{animation:fadeUp .65s ease .18s both;}
.s3{animation:fadeUp .65s ease .28s both;}
.s4{animation:fadeUp .65s ease .38s both;}
.s5{animation:fadeUp .65s ease .48s both;}
.s6{animation:fadeUp .65s ease .58s both;}
.s7{animation:fadeUp .65s ease .68s both;}

/* ── NAV ── */
.nav{position:fixed;top:0;left:0;width:100vw;height:64px;z-index:999;background:rgba(237,236,234,.92);border-bottom:1px solid transparent;display:flex;align-items:center;padding:0 44px;gap:0;transition:border-color .3s,box-shadow .3s,background .3s;backdrop-filter:blur(12px);}
.nav--scrolled{border-color:rgba(26,26,26,.1);box-shadow:0 2px 24px rgba(26,26,26,.07);}
.nav-logo{font-family:'DM Serif Display',serif;font-size:21px;font-weight:400;color:#1a1a1a;letter-spacing:-.4px;background:none;border:none;cursor:pointer;margin-right:52px;flex-shrink:0;user-select:none;padding:0;transition:opacity .2s;}
.nav-logo:hover{opacity:.7;}
.nav-logo sup{font-family:'DM Sans',sans-serif;font-size:9px;vertical-align:super;}
.nav-links{display:flex;flex:1;}
.nav-link{height:64px;padding:0 18px;border:none;background:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:400;color:#888;position:relative;transition:color .2s;white-space:nowrap;}
.nav-link:hover{color:#1a1a1a;}
.nav-link--on{color:#1a1a1a;font-weight:500;}
.nav-link--on::after{content:'';position:absolute;bottom:0;left:18px;right:18px;height:2px;background:#1a1a1a;}
.nav-right{margin-left:auto;display:flex;gap:10px;align-items:center;}
.nav-icon{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:none;border:none;cursor:pointer;color:#999;text-decoration:none;transition:color .2s;border-radius:8px;}
.nav-icon:hover{color:#1a1a1a;background:rgba(26,26,26,.06);}
.nav-login{height:36px;padding:0 16px;border:1.5px solid rgba(26,26,26,.18);background:transparent;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:#555;border-radius:8px;transition:all .2s;}
.nav-login:hover{border-color:#1a1a1a;color:#1a1a1a;}
.nav-register{height:36px;padding:0 18px;border:none;background:#1a1a1a;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:#edecea;border-radius:8px;transition:background .2s;}
.nav-register:hover{background:#333;}
.nav-avatar{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px 0 6px;border:1.5px solid rgba(26,26,26,.12);background:#fff;cursor:pointer;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:#1a1a1a;transition:all .2s;box-shadow:0 1px 4px rgba(26,26,26,.06);}
.nav-avatar:hover{border-color:#1a1a1a;}
.nav-avatar-dot{width:26px;height:26px;border-radius:50%;background:#1a1a1a;color:#edecea;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;}
.nav-avatar-name{max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}

/* ── HERO ── */
.hero-section{position:relative;width:100vw;min-height:100vh;padding-top:64px;overflow:hidden;background:#edecea;display:flex;flex-direction:column;}
.hero-inner{flex:1;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:40px;padding:40px 80px 60px;position:relative;z-index:2;max-width:1400px;width:100%;margin:0 auto;}
.hero-text{display:flex;flex-direction:column;gap:0;}
.hero-eyebrow{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:600;letter-spacing:2.5px;text-transform:uppercase;color:#888;margin-bottom:20px;}
.hero-eyebrow-dot{width:7px;height:7px;border-radius:50%;background:#d97706;animation:floatY 2s ease-in-out infinite;}
.hero-heading{font-family:'DM Serif Display',serif;font-size:clamp(52px,7vw,96px);font-weight:400;color:#1a1a1a;letter-spacing:-3.5px;line-height:.93;margin-bottom:24px;}
.hero-heading-em{font-style:italic;color:#1a1a1a;position:relative;}
.hero-heading-em::after{content:'';position:absolute;bottom:4px;left:0;right:0;height:3px;background:linear-gradient(90deg,#d97706,transparent);transform-origin:left;animation:ruleIn .9s cubic-bezier(.77,0,.18,1) .8s both;}
@keyframes ruleIn{from{transform:scaleX(0);}to{transform:scaleX(1);}}
.hero-desc{font-size:16px;font-weight:300;color:#777;line-height:1.8;max-width:420px;margin-bottom:28px;}
.hero-stats{display:flex;gap:28px;margin-bottom:32px;flex-wrap:wrap;}
.hero-stat{display:flex;flex-direction:column;gap:3px;}
.hero-stat-n{font-family:'DM Serif Display',serif;font-size:24px;font-weight:400;color:#1a1a1a;letter-spacing:-1px;}
.hero-stat-l{font-size:9.5px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#bbb;}
.hero-btns{display:flex;gap:12px;margin-bottom:28px;flex-wrap:wrap;}
.hero-socials{display:flex;gap:10px;flex-wrap:wrap;}
.hero-social-chip{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border:1px solid rgba(26,26,26,.15);border-radius:100px;font-size:12px;font-weight:500;color:#666;text-decoration:none;transition:all .2s;}
.hero-social-chip:hover{border-color:#1a1a1a;color:#1a1a1a;background:rgba(26,26,26,.04);}

/* Hero visual */
.hero-visual{position:relative;display:flex;align-items:center;justify-content:center;height:520px;}
.hero-photo-frame{position:relative;width:360px;height:460px;border-radius:32px;overflow:hidden;box-shadow:0 32px 80px rgba(26,26,26,.2);}
.hero-photo-img{width:100%;height:100%;object-fit:cover;object-position:center top;transition:transform 9s ease;}
.hero-photo-frame:hover .hero-photo-img{transform:scale(1.04);}
.hero-photo-ring{position:absolute;inset:0;border-radius:32px;border:2px solid rgba(26,26,26,.15);animation:ringPulse 3s ease-out infinite;}
.hero-photo-ring-2{animation-delay:.8s;}
.hero-float-card{position:absolute;background:#fff;border-radius:16px;padding:14px 18px;display:flex;align-items:center;gap:12px;box-shadow:0 8px 32px rgba(26,26,26,.14);border:1px solid rgba(26,26,26,.06);}
.hero-float-card--tl{top:40px;left:-30px;}
.hero-float-card--br{bottom:80px;right:-20px;}
.hero-float-card--bl{bottom:20px;left:10px;}

/* Scroll indicator */
.hero-scroll-hint{display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;padding:20px;position:relative;z-index:2;margin:0 auto;transition:opacity .2s;}
.hero-scroll-hint:hover{opacity:.6;}
.hero-scroll-hint span{font-size:10px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#bbb;}
.hero-scroll-mouse{width:26px;height:40px;border:2px solid rgba(26,26,26,.25);border-radius:100px;display:flex;align-items:flex-start;justify-content:center;padding:6px;}
.hero-scroll-dot{width:4px;height:8px;border-radius:100px;background:#1a1a1a;animation:scrollDot 1.8s ease-in-out infinite;}

/* ── BUTTONS ── */
.btn-primary{display:inline-flex;align-items:center;gap:8px;padding:14px 28px;border:none;cursor:pointer;background:#1a1a1a;color:#edecea;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;border-radius:12px;transition:background .2s,transform .2s,box-shadow .2s;box-shadow:0 4px 16px rgba(26,26,26,.2);}
.btn-primary:hover{background:#333;transform:translateY(-2px);box-shadow:0 8px 24px rgba(26,26,26,.25);}
.btn-primary--light{background:#edecea;color:#1a1a1a;box-shadow:0 4px 16px rgba(26,26,26,.1);}
.btn-primary--light:hover{background:#d8d6d3;}
.btn-ghost-hero{display:inline-flex;align-items:center;gap:8px;padding:14px 28px;border:1.5px solid rgba(26,26,26,.2);background:transparent;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;color:#555;border-radius:12px;transition:all .2s;}
.btn-ghost-hero:hover{border-color:#1a1a1a;color:#1a1a1a;background:rgba(26,26,26,.04);}

/* ── SECTIONS ── */
.section{width:100%;padding:96px 0;background:#edecea;}
.section-alt{background:#e5e3e0;}
.section-inner{width:100%;padding:0 80px;}
.section-tag{font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#bbb;margin-bottom:12px;}
.section-title{font-family:'DM Serif Display',serif;font-size:clamp(28px,3.5vw,44px);font-weight:400;color:#1a1a1a;letter-spacing:-1.5px;line-height:1.1;margin-bottom:10px;}
.section-title em{font-style:italic;color:#777;}
.section-sub{font-size:15px;font-weight:300;color:#888;line-height:1.7;max-width:520px;margin-bottom:48px;}
.section-row{display:flex;align-items:baseline;justify-content:space-between;gap:16px;}
.text-link{background:none;border:none;cursor:pointer;font-size:13px;color:#999;font-family:'DM Sans',sans-serif;transition:color .2s;white-space:nowrap;}
.text-link:hover{color:#1a1a1a;}

/* ── STATS GRID ── */
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-bottom:48px;}

/* ── FEATURE CARDS ── */
.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:56px;}
.feature-card{background:#fff;border-radius:24px;padding:36px 32px;cursor:pointer;position:relative;overflow:hidden;border:1px solid rgba(26,26,26,.06);box-shadow:0 2px 12px rgba(26,26,26,.05);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s ease;}
.feature-card-icon{width:54px;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:26px;margin-bottom:20px;}
.feature-card-title{font-family:'DM Serif Display',serif;font-size:22px;font-weight:400;color:#1a1a1a;margin-bottom:10px;}
.feature-card-desc{font-size:14px;font-weight:300;color:#999;line-height:1.7;margin-bottom:22px;}
.feature-card-link{font-size:13.5px;font-weight:600;color:#1a1a1a;}
.feature-card-stripe{position:absolute;top:0;left:0;width:4px;height:100%;border-radius:0 4px 4px 0;}

/* ── ANALYTICS ── */
.analytics-row{display:flex;gap:20px;flex-wrap:wrap;}
.analytics-card{background:#fff;border-radius:20px;padding:26px;border:1px solid rgba(26,26,26,.07);box-shadow:0 2px 12px rgba(26,26,26,.05);transition:transform .25s ease,box-shadow .25s ease;flex:1;min-width:200px;}
.analytics-card:hover{transform:translateY(-4px);box-shadow:0 14px 40px rgba(26,26,26,.1);}
.analytics-card-head{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:16px;gap:12px;}
.analytics-card-label{font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#bbb;margin-bottom:6px;}
.analytics-card-val{font-size:16px;font-weight:500;color:#1a1a1a;letter-spacing:-.5px;}
.analytics-badge{padding:5px 12px;border-radius:100px;font-size:11.5px;font-weight:600;white-space:nowrap;}
.analytics-badge--green{background:#dcfce7;color:#166534;}
.analytics-badge--amber{background:#fef3c7;color:#92400e;}
.quick-action-btn{width:100%;padding:12px 16px;border:1.5px solid rgba(26,26,26,.12);background:transparent;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:500;color:#555;border-radius:12px;text-align:left;transition:all .2s;margin-bottom:8px;}
.quick-action-btn:hover{border-color:#1a1a1a;color:#1a1a1a;background:rgba(26,26,26,.03);}
.quick-action-btn:last-child{margin-bottom:0;}

/* ── GRIDS ── */
.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;}
.grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;}

/* ── FILTER ── */
.filter-row{display:flex;gap:8px;margin:24px 0 28px;flex-wrap:wrap;}
.chip-filter{padding:8px 20px;border:1.5px solid rgba(26,26,26,.15);background:#fff;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;color:#777;transition:all .18s;border-radius:100px;}
.chip-filter:hover{border-color:#1a1a1a;color:#1a1a1a;}
.chip-filter--on{background:#1a1a1a;color:#edecea;border-color:#1a1a1a;}

/* ── SERIES ── */
.series-card{background:#fff;overflow:hidden;cursor:pointer;border-radius:22px;border:1px solid rgba(26,26,26,.07);box-shadow:0 2px 10px rgba(26,26,26,.05);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s ease,border-color .2s;}
.series-card:hover{transform:translateY(-6px);box-shadow:0 16px 48px rgba(26,26,26,.13);}
.series-card--open{border-color:#1a1a1a;transform:translateY(-3px);}
.series-card-top{padding:36px 26px 24px;border-bottom:1px solid rgba(26,26,26,.07);}
.series-icon{font-size:52px;display:block;margin-bottom:16px;animation:floatY 4s ease-in-out infinite;}
.series-player{margin-top:30px;background:#fff;border-radius:24px;border:1px solid rgba(26,26,26,.07);box-shadow:0 6px 40px rgba(26,26,26,.12);overflow:hidden;}
.series-player-head{display:flex;align-items:center;gap:16px;padding:22px 26px;border-bottom:1px solid rgba(26,26,26,.08);background:#faf9f7;flex-wrap:wrap;}

/* ── PROFILE ── */
.profile-grid{display:grid;grid-template-columns:300px 1fr;gap:24px;}
.profile-card{background:#fff;padding:36px 30px;border-radius:22px;border:1px solid rgba(26,26,26,.07);box-shadow:0 2px 10px rgba(26,26,26,.05);align-self:start;}
.profile-avatar{width:68px;height:68px;background:#1a1a1a;display:flex;align-items:center;justify-content:center;color:#edecea;font-family:'DM Serif Display',serif;font-size:22px;margin-bottom:18px;border-radius:18px;}
.about-card{background:#fff;padding:30px 34px;border-radius:22px;border:1px solid rgba(26,26,26,.07);box-shadow:0 2px 10px rgba(26,26,26,.05);transition:transform .25s ease,box-shadow .25s ease;}
.about-card:hover{transform:translateY(-4px);box-shadow:0 14px 40px rgba(26,26,26,.1);}
.about-card--dark{background:#1a1a1a;border-color:transparent;}
.card-title{font-family:'DM Serif Display',serif;font-size:18px;font-weight:400;color:#1a1a1a;margin-bottom:12px;}
.about-text{font-size:14px;font-weight:300;color:#666;line-height:1.85;}

/* ── JOIN BANNER ── */
.join-banner{display:flex;align-items:center;justify-content:space-between;gap:24px;background:#1a1a1a;border-radius:22px;padding:32px 40px;margin-top:32px;flex-wrap:wrap;position:relative;overflow:hidden;}

/* ── FOOTER ── */
.footer{width:100%;background:#1a1a1a;padding:56px 0 40px;}
.footer-inner{max-width:1400px;margin:0 auto;padding:0 80px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:24px;}
.footer-logo{font-family:'DM Serif Display',serif;font-size:26px;font-weight:400;color:#fff;letter-spacing:-.5px;display:block;margin-bottom:6px;}
.footer-logo sup{font-family:'DM Sans',sans-serif;font-size:9px;}
.footer-sub{font-size:13px;font-weight:300;color:rgba(255,255,255,.28);}
.footer-links{display:flex;gap:28px;flex-wrap:wrap;}
.footer-link{font-size:10.5px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.28);text-decoration:none;transition:color .2s;}
.footer-link:hover{color:rgba(255,255,255,.75);}
.footer-copy{font-size:11.5px;color:rgba(255,255,255,.14);}

/* ── RESPONSIVE ── */
@media(max-width:1280px){
  .hero-inner,.section-inner,.footer-inner{padding-left:52px;padding-right:52px;}
  .grid-4{grid-template-columns:repeat(3,1fr);}
  .stats-grid{grid-template-columns:repeat(2,1fr);}
}
@media(max-width:1024px){
  .hero-inner{grid-template-columns:1fr;padding:36px 40px;}
  .hero-visual{height:380px;margin-top:20px;}
  .hero-photo-frame{width:280px;height:360px;}
  .feature-grid{grid-template-columns:repeat(2,1fr);}
  .grid-3{grid-template-columns:repeat(2,1fr);}
  .grid-4{grid-template-columns:repeat(2,1fr);}
  .profile-grid{grid-template-columns:1fr;}
  .analytics-row{flex-direction:column;}
  .section-inner{padding:0 40px;}
}
@media(max-width:768px){
  .hero-visual,.hero-float-card{display:none;}
  .hero-inner{padding:28px 24px;}
  .hero-heading{font-size:52px;letter-spacing:-2.5px;}
  .grid-3,.grid-4,.stats-grid,.feature-grid{grid-template-columns:1fr;}
  .section-inner{padding:0 24px;}
  .nav{padding:0 20px;}
  .nav-links .nav-link:nth-child(n+5){display:none;}
  .nav-login{display:none;}
  .nav-avatar-name{display:none;}
  .footer-inner{padding:0 24px;flex-direction:column;text-align:center;}
  .footer-links{justify-content:center;}
  .section-inner,.footer-inner{padding-left:24px;padding-right:24px;}
  .join-banner{padding:24px;}
}
@media(max-width:500px){
  .hero-heading{font-size:44px;}
  .nav-links .nav-link:nth-child(n+4){display:none;}
}
`;
