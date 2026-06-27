"""
LaunchPad — Student Job & Learning Platform
FastAPI Backend
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import uuid

# ─── Config ───────────────────────────────────────────────────────────────────
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

app = FastAPI(title="LaunchPad API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# ─── In-Memory DB (replace with PostgreSQL via SQLAlchemy in production) ──────
users_db: dict = {}       # email -> User
jobs_db: list = [
    {"id": "1", "company": "Google", "role": "SWE Intern", "location": "Remote", "type": "Internship", "logo": "G", "color": "#4285F4", "link": "https://careers.google.com", "eligible": "2025/2026 grad"},
    {"id": "2", "company": "Microsoft", "role": "Cloud Intern", "location": "Hybrid", "type": "Internship", "logo": "M", "color": "#00A4EF", "link": "https://careers.microsoft.com", "eligible": "Any"},
    {"id": "3", "company": "Infosys", "role": "Graduate Engineer Trainee", "location": "On-site", "type": "Full-time", "logo": "I", "color": "#007CC3", "link": "https://infosys.com/careers", "eligible": "2024/2025 grad"},
    {"id": "4", "company": "Razorpay", "role": "Frontend Developer", "location": "Remote", "type": "Full-time", "logo": "R", "color": "#2EB872", "link": "https://razorpay.com/jobs", "eligible": "Any"},
    {"id": "5", "company": "Flipkart", "role": "Data Analyst Intern", "location": "Hybrid", "type": "Internship", "logo": "F", "color": "#F4842C", "link": "https://flipkartcareers.com", "eligible": "Final year"},
    {"id": "6", "company": "Swiggy", "role": "Backend Intern", "location": "Remote", "type": "Internship", "logo": "S", "color": "#FC8019", "link": "https://careers.swiggy.com", "eligible": "3rd/4th year"},
]
resources_db: list = [
    {"id": "1", "title": "DSA Interview Bible", "type": "PDF", "tag": "Interview Prep", "icon": "📄", "url": "/files/dsa.pdf"},
    {"id": "2", "title": "System Design Notes", "type": "Notes", "tag": "CS Fundamentals", "icon": "📝", "url": "/files/sysdesign.pdf"},
    {"id": "3", "title": "React Complete Guide", "type": "Link", "tag": "Frontend", "icon": "🔗", "url": "https://react.dev"},
    {"id": "4", "title": "Python Cheatsheet", "type": "PDF", "tag": "Python", "icon": "📄", "url": "/files/python.pdf"},
    {"id": "5", "title": "SQL Mastery Notes", "type": "Notes", "tag": "Database", "icon": "📝", "url": "/files/sql.pdf"},
]
series_db: list = [
    {
        "id": "1", "title": "Python in 15 Days", "description": "Master Python from scratch with hands-on projects",
        "days": 15, "icon": "🐍", "color": "orange",
        "videos": [
            {"day": 1, "title": "Python Basics & Setup", "youtube_id": "rfscVS0vtbw"},
            {"day": 2, "title": "Variables & Data Types", "youtube_id": "khKv-8q7YmY"},
            {"day": 3, "title": "Conditions & Loops", "youtube_id": "DZwmZ8Usvnk"},
        ]
    },
    {
        "id": "2", "title": "DSA for Beginners", "description": "Arrays, Trees, Graphs — crack any coding interview",
        "days": 30, "icon": "🧠", "color": "blue",
        "videos": [
            {"day": 1, "title": "Arrays & Strings", "youtube_id": "RBSGKlAvoiM"},
            {"day": 2, "title": "Linked Lists", "youtube_id": "njTh_OwMljA"},
        ]
    },
    {
        "id": "3", "title": "Web Dev Bootcamp", "description": "Build full-stack web apps from zero to hero",
        "days": 21, "icon": "🌐", "color": "green",
        "videos": [
            {"day": 1, "title": "HTML Fundamentals", "youtube_id": "pQN-pnXPaVg"},
            {"day": 2, "title": "CSS Mastery", "youtube_id": "1Rs2ND1ryYc"},
        ]
    },
]
liked_resources_db: dict = {}   # user_email -> set of resource ids
progress_db: dict = {}          # user_email -> {series_id -> [completed_day_numbers]}

# ─── Schemas ──────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    college: Optional[str] = None
    branch: Optional[str] = None
    year_of_study: Optional[str] = None

class UserProfile(BaseModel):
    name: str
    email: str
    college: Optional[str]
    branch: Optional[str]
    year_of_study: Optional[str]

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserProfile

class JobCreate(BaseModel):
    company: str
    role: str
    location: str   # Remote / On-site / Hybrid
    type: str       # Internship / Full-time
    logo: str
    color: str
    link: str
    eligible: Optional[str] = None

class ResourceCreate(BaseModel):
    title: str
    type: str   # PDF / Notes / Link
    tag: str
    icon: str
    url: str

class SeriesCreate(BaseModel):
    title: str
    description: str
    days: int
    icon: str
    color: str

class ProgressUpdate(BaseModel):
    series_id: str
    day: int
    completed: bool

# ─── Auth helpers ─────────────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None or email not in users_db:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    return users_db[email]

# ─── Auth Routes ──────────────────────────────────────────────────────────────
@app.post("/api/auth/signup", response_model=Token, status_code=201)
async def signup(data: UserCreate):
    if data.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "name": data.name,
        "email": data.email,
        "college": data.college,
        "branch": data.branch,
        "year_of_study": data.year_of_study,
        "hashed_password": hash_password(data.password),
        "created_at": datetime.utcnow().isoformat(),
    }
    users_db[data.email] = user
    token = create_token({"sub": data.email})
    return {"access_token": token, "token_type": "bearer", "user": UserProfile(**user)}

@app.post("/api/auth/login", response_model=Token)
async def login(form: OAuth2PasswordRequestForm = Depends()):
    user = users_db.get(form.username)
    if not user or not verify_password(form.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": user["email"]})
    return {"access_token": token, "token_type": "bearer", "user": UserProfile(**user)}

@app.get("/api/auth/me", response_model=UserProfile)
async def me(current_user=Depends(get_current_user)):
    return UserProfile(**current_user)

# ─── Jobs Routes ──────────────────────────────────────────────────────────────
@app.get("/api/jobs")
async def get_jobs(
    type: Optional[str] = None,
    location: Optional[str] = None,
    search: Optional[str] = None,
    current_user=Depends(get_current_user)
):
    result = jobs_db.copy()
    if type:
        result = [j for j in result if j["type"].lower() == type.lower()]
    if location:
        result = [j for j in result if j["location"].lower() == location.lower()]
    if search:
        q = search.lower()
        result = [j for j in result if q in j["company"].lower() or q in j["role"].lower()]
    return {"jobs": result, "total": len(result)}

@app.get("/api/jobs/{job_id}")
async def get_job(job_id: str, current_user=Depends(get_current_user)):
    job = next((j for j in jobs_db if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

# ─── Resources Routes ─────────────────────────────────────────────────────────
@app.get("/api/resources")
async def get_resources(
    type: Optional[str] = None,
    tag: Optional[str] = None,
    liked_only: bool = False,
    current_user=Depends(get_current_user)
):
    email = current_user["email"]
    liked = liked_resources_db.get(email, set())
    result = resources_db.copy()
    if type:
        result = [r for r in result if r["type"].lower() == type.lower()]
    if tag:
        result = [r for r in result if r["tag"].lower() == tag.lower()]
    if liked_only:
        result = [r for r in result if r["id"] in liked]
    # Attach liked status
    for r in result:
        r["liked"] = r["id"] in liked
    return {"resources": result, "total": len(result)}

@app.post("/api/resources/{resource_id}/like")
async def toggle_like(resource_id: str, current_user=Depends(get_current_user)):
    email = current_user["email"]
    if email not in liked_resources_db:
        liked_resources_db[email] = set()
    liked = liked_resources_db[email]
    if resource_id in liked:
        liked.discard(resource_id)
        action = "unliked"
    else:
        liked.add(resource_id)
        action = "liked"
    return {"action": action, "resource_id": resource_id}

# ─── Series Routes ────────────────────────────────────────────────────────────
@app.get("/api/series")
async def get_series(current_user=Depends(get_current_user)):
    email = current_user["email"]
    user_progress = progress_db.get(email, {})
    result = []
    for s in series_db:
        completed = user_progress.get(s["id"], [])
        result.append({
            **s,
            "completed_days": completed,
            "progress_pct": round(len(completed) / s["days"] * 100, 1)
        })
    return {"series": result}

@app.get("/api/series/{series_id}")
async def get_single_series(series_id: str, current_user=Depends(get_current_user)):
    s = next((s for s in series_db if s["id"] == series_id), None)
    if not s:
        raise HTTPException(status_code=404, detail="Series not found")
    email = current_user["email"]
    completed = progress_db.get(email, {}).get(series_id, [])
    return {**s, "completed_days": completed, "progress_pct": round(len(completed) / s["days"] * 100, 1)}

@app.post("/api/series/progress")
async def update_progress(data: ProgressUpdate, current_user=Depends(get_current_user)):
    email = current_user["email"]
    if email not in progress_db:
        progress_db[email] = {}
    if data.series_id not in progress_db[email]:
        progress_db[email][data.series_id] = []
    completed = progress_db[email][data.series_id]
    if data.completed and data.day not in completed:
        completed.append(data.day)
    elif not data.completed and data.day in completed:
        completed.remove(data.day)
    return {"series_id": data.series_id, "completed_days": completed}

# ─── Dashboard Stats ──────────────────────────────────────────────────────────
@app.get("/api/dashboard/stats")
async def dashboard_stats(current_user=Depends(get_current_user)):
    email = current_user["email"]
    liked = liked_resources_db.get(email, set())
    user_progress = progress_db.get(email, {})
    total_completed = sum(len(v) for v in user_progress.values())
    return {
        "total_jobs": len(jobs_db),
        "total_resources": len(resources_db),
        "total_series": len(series_db),
        "liked_resources": len(liked),
        "completed_videos": total_completed,
        "registered_students": len(users_db),
    }

# ─── Health ───────────────────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}

# ─── Run ──────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
