/**
 * LandingPage.jsx  —  Drop-in replacement for the landing screen in App.jsx
 *
 * Usage in App.jsx:
 *   import LandingPage from './LandingPage';
 *   // replace the old LandingPage component call with:
 *   if (phase === "landing") return <><G /><LandingPage onEnter={() => setPhase("auth")} /></>
 *
 * Photo: place your photo at  public/profile.jpg  (already done)
 */

import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES  —  Cormorant Garamond (luxury serif display) + Jost (geometric body)
───────────────────────────────────────────────────────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600&family=Jost:wght@200;300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; overflow: hidden; }
  body { font-family: 'Jost', sans-serif; background: #0a0a0a; }

  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; } to { opacity: 1; }
  }
  @keyframes lineGrow {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }
  @keyframes grain {
    0%,100% { transform: translate(0,0); }
    10%  { transform: translate(-2%,-3%); }
    20%  { transform: translate(3%, 2%); }
    30%  { transform: translate(-1%, 4%); }
    40%  { transform: translate(4%,-1%); }
    50%  { transform: translate(-3%, 3%); }
    60%  { transform: translate(2%, -4%); }
    70%  { transform: translate(-4%, 2%); }
    80%  { transform: translate(3%,  3%); }
    90%  { transform: translate(-2%, -2%); }
  }
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  @keyframes pulse {
    0%,100% { opacity: 1; } 50% { opacity: 0.4; }
  }
  @keyframes floatY {
    0%,100% { transform: translateY(0); }
    50%     { transform: translateY(-8px); }
  }

  .lp-root {
    display: grid;
    grid-template-columns: 1fr 480px;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  /* ── LEFT : full-bleed photo ── */
  .lp-photo-panel {
    position: relative;
    overflow: hidden;
  }
  .lp-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    display: block;
    transition: transform 8s ease;
  }
  .lp-photo-panel:hover .lp-photo {
    transform: scale(1.04);
  }
  /* subtle film grain overlay */
  .lp-grain {
    position: absolute; inset: -40%;
    width: 180%; height: 180%;
    opacity: 0.045;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    animation: grain 0.8s steps(1) infinite;
    pointer-events: none;
  }
  /* gradient vignette on right edge — blends into right panel */
  .lp-vignette {
    position: absolute; inset: 0;
    background: linear-gradient(
      to right,
      transparent 55%,
      rgba(10,10,10,0.55) 80%,
      rgba(10,10,10,0.9) 100%
    );
    pointer-events: none;
  }
  /* top left watermark */
  .lp-watermark {
    position: absolute; top: 36px; left: 40px;
    font-family: 'Cormorant Garamond', serif;
    font-size: 13px; font-weight: 500; letter-spacing: 4px;
    text-transform: uppercase; color: rgba(255,255,255,0.55);
    animation: fadeIn 1.4s ease 0.2s both;
  }
  /* bottom left caption */
  .lp-caption {
    position: absolute; bottom: 36px; left: 40px; right: 40%;
    animation: fadeIn 1.4s ease 1.2s both;
    opacity: 0;
  }

  /* ── RIGHT : info panel ── */
  .lp-info-panel {
    background: #0c0c0c;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 48px 52px 44px;
    position: relative;
    overflow: hidden;
  }
  /* subtle grid lines */
  .lp-grid-bg {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  /* glow blob */
  .lp-blob {
    position: absolute; width: 360px; height: 360px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(108,92,231,0.12) 0%, transparent 70%);
    top: -80px; right: -100px;
    pointer-events: none;
  }

  /* animated rule */
  .lp-rule {
    height: 1px;
    background: linear-gradient(90deg, #6c5ce7, rgba(108,92,231,0.2));
    transform-origin: left;
    animation: lineGrow 0.9s cubic-bezier(.77,0,.18,1) both;
  }

  /* stat row item */
  .lp-stat {
    border-top: 1px solid rgba(255,255,255,0.08);
    padding: 18px 0;
  }
  .lp-stat:last-child {
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }

  /* enter button */
  .lp-cta {
    display: inline-flex; align-items: center; gap: 12px;
    padding: 16px 36px;
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 2px;
    background: transparent;
    color: #fff;
    font-family: 'Jost', sans-serif;
    font-size: 13px; font-weight: 500; letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    position: relative; overflow: hidden;
    transition: border-color 0.3s, color 0.3s;
  }
  .lp-cta::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, #6c5ce7, #a78bfa);
    transform: translateX(-100%);
    transition: transform 0.4s cubic-bezier(.77,0,.18,1);
    z-index: 0;
  }
  .lp-cta:hover::before { transform: translateX(0); }
  .lp-cta:hover { border-color: transparent; }
  .lp-cta span { position: relative; z-index: 1; }

  /* social icon chips */
  .lp-social {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 8px 16px;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 100px;
    font-family: 'Jost', sans-serif;
    font-size: 12px; font-weight: 500; letter-spacing: 0.3px;
    color: rgba(255,255,255,0.65);
    text-decoration: none;
    transition: all 0.25s;
    background: rgba(255,255,255,0.03);
  }
  .lp-social:hover {
    border-color: rgba(108,92,231,0.6);
    color: #fff;
    background: rgba(108,92,231,0.12);
    transform: translateY(-2px);
  }

  .lp-tag {
    display: inline-flex;
    padding: 4px 12px;
    border: 1px solid rgba(108,92,231,0.45);
    border-radius: 2px;
    font-family: 'Jost', sans-serif;
    font-size: 10.5px; font-weight: 600; letter-spacing: 2px;
    text-transform: uppercase;
    color: #a78bfa;
  }

  /* staggered animation helpers */
  .anim-1 { animation: fadeSlideUp 0.8s ease 0.3s both; opacity: 0; }
  .anim-2 { animation: fadeSlideUp 0.8s ease 0.5s both; opacity: 0; }
  .anim-3 { animation: fadeSlideUp 0.8s ease 0.7s both; opacity: 0; }
  .anim-4 { animation: fadeSlideUp 0.8s ease 0.9s both; opacity: 0; }
  .anim-5 { animation: fadeSlideUp 0.8s ease 1.1s both; opacity: 0; }
  .anim-6 { animation: fadeSlideUp 0.8s ease 1.3s both; opacity: 0; }
  .anim-7 { animation: fadeSlideUp 0.8s ease 1.5s both; opacity: 0; }
  .rule-anim { animation: lineGrow 1s cubic-bezier(.77,0,.18,1) 0.6s both; }
`;

/* ─── SVG ICONS ─────────────────────────────────────────────────────────────── */
const IgIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="3.5"/>
    <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>
  </svg>
);
const YtIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.97C18.88 4 12 4 12 4s-6.88 0-8.59.45A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.97C5.12 20 12 20 12 20s6.88 0 8.59-.45a2.78 2.78 0 0 0 1.95-1.97A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/>
  </svg>
);
const GhIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
  </svg>
);
const LiIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

/* ─── COUNTER ────────────────────────────────────────────────────────────────── */
function useCountUp(end, duration = 1200, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(ease * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, end, duration]);
  return val;
}

function Stat({ number, suffix, label, delay }) {
  const [started, setStarted] = useState(false);
  const val = useCountUp(number, 1400, started);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div className="lp-stat">
      <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginBottom: 4 }}>
        <span style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 38, fontWeight: 600,
          color: "#fff", letterSpacing: "-1px", lineHeight: 1
        }}>{val.toLocaleString()}</span>
        <span style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 24, fontWeight: 400,
          color: "#a78bfa", marginLeft: 2
        }}>{suffix}</span>
      </div>
      <p style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 11, fontWeight: 400,
        letterSpacing: "2.5px", textTransform: "uppercase",
        color: "rgba(255,255,255,0.38)"
      }}>{label}</p>
    </div>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────────────────────────── */
export default function LandingPage({ onEnter }) {
  const PHOTO = "/profile.jpg";

  return (
    <>
      <style>{styles}</style>

      <div className="lp-root">

        {/* ══════════════════════════════════════════════
            LEFT  —  Full-bleed photo
        ══════════════════════════════════════════════ */}
        <div className="lp-photo-panel">
          <img src={PHOTO} alt="Kaabil Engineer" className="lp-photo" />
          <div className="lp-grain" />
          <div className="lp-vignette" />

          {/* top-left watermark */}
          <div className="lp-watermark">
            Kaabil &nbsp;·&nbsp; 2025
          </div>

          {/* bottom caption */}
          <div className="lp-caption">
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: "italic", fontSize: 13.5,
              color: "rgba(255,255,255,0.42)", letterSpacing: "0.3px", lineHeight: 1.7
            }}>
              "Engineering skills meet content creation —<br/>
              helping 50K+ students crack their dream jobs."
            </p>
          </div>
        </div>

        {/* ══════════════════════════════════════════════
            RIGHT  —  Info panel
        ══════════════════════════════════════════════ */}
        <div className="lp-info-panel">
          <div className="lp-grid-bg" />
          <div className="lp-blob" />

          {/* ── TOP : brand + tag ── */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <div className="anim-1" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: "linear-gradient(135deg,#a78bfa,#6c5ce7)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 15
              }}>🚀</div>
              <span style={{
                fontFamily: "'Jost', sans-serif",
                fontSize: 15, fontWeight: 600,
                color: "#fff", letterSpacing: "0.3px"
              }}>Kaabil</span>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)", marginLeft: 8 }} />
            </div>
          </div>

          {/* ── MIDDLE : name, role, bio ── */}
          <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 0 }}>

            <div className="anim-2">
              <div className="lp-tag" style={{ marginBottom: 20 }}>Educational Influencer · Engineer</div>
            </div>

            <div className="anim-3">
              <h1 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(44px, 5.5vw, 64px)",
                fontWeight: 600, color: "#fff",
                letterSpacing: "-1.5px", lineHeight: 1.05,
                marginBottom: 6
              }}>
                Kaabil<br/>
                <span style={{ fontStyle: "italic", color: "#a78bfa" }}>Engineer.</span>
              </h1>
            </div>

            <div className="anim-4" style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", animation: "pulse 2s infinite", flexShrink: 0 }} />
                <p style={{
                  fontFamily: "'Jost', sans-serif",
                  fontSize: 13, fontWeight: 400,
                  color: "rgba(255,255,255,0.45)",
                  letterSpacing: "1.8px", textTransform: "uppercase"
                }}>B.Tech Computer Engineering · Final Year</p>
              </div>
            </div>

            {/* Animated rule */}
            <div className="rule-anim" style={{ marginBottom: 28 }}>
              <div className="lp-rule" />
            </div>

            <div className="anim-4" style={{ marginBottom: 36 }}>
              <p style={{
                fontFamily: "'Jost', sans-serif",
                fontSize: 14.5, fontWeight: 300,
                color: "rgba(255,255,255,0.55)",
                lineHeight: 1.85, letterSpacing: "0.1px"
              }}>
                Placed at a top product startup. Now helping engineering
                students crack placements, build real projects, and grow their
                careers through honest, no-fluff content.
              </p>
            </div>

            {/* Stats */}
            <div className="anim-5" style={{ marginBottom: 36 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px" }}>
                <Stat number={50}  suffix="K+"  label="Instagram Followers" delay={900}  />
                <Stat number={15}  suffix="K+"  label="YouTube Subscribers"  delay={1050} />
                <Stat number={500} suffix="+"   label="Students Placed"      delay={1200} />
                <Stat number={120} suffix="+"   label="Job Listings"         delay={1350} />
              </div>
            </div>

            {/* Social links */}
            <div className="anim-6" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 36 }}>
              <a href="https://www.instagram.com/kaabil.engineer/" target="_blank" rel="noopener noreferrer" className="lp-social">
                <IgIcon /> @kaabil.engineer
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="lp-social">
                <YtIcon /> YouTube
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="lp-social">
                <GhIcon /> GitHub
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="lp-social">
                <LiIcon /> LinkedIn
              </a>
            </div>
          </div>

          {/* ── BOTTOM : CTA ── */}
          <div className="anim-7" style={{ position: "relative", zIndex: 1 }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between", flexWrap: "wrap", gap: 16
            }}>
              <button className="lp-cta" onClick={onEnter}>
                <span>Enter Platform</span>
                <span style={{ fontSize: 16 }}>→</span>
              </button>

              <p style={{
                fontFamily: "'Jost', sans-serif",
                fontSize: 11, fontWeight: 400,
                color: "rgba(255,255,255,0.22)",
                letterSpacing: "1.5px", textTransform: "uppercase"
              }}>Pune, Maharashtra · India</p>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
