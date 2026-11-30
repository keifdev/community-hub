from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
import app.models
from app.routers import (
    members_router,
    events_router,
    attendance_router,
    ministries_router,
    users_router,
    finance_router,
    requests_router,
    announcements_router,
    audit_router,
    auth_router
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Community Hub Management API",
    description="API for Greenfield Community Center Management System",
    version="1.0.0"
)

# CORS
# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://community-hub-app-delta.vercel.app"  # Your Vercel URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(members_router)
app.include_router(events_router)
app.include_router(attendance_router)
app.include_router(ministries_router)
app.include_router(users_router)
app.include_router(finance_router)
app.include_router(requests_router)
app.include_router(announcements_router)
app.include_router(audit_router)

# FIXED: Force the auth router to use the /auth prefix
app.include_router(auth_router, prefix="/auth", tags=["auth"])

@app.get("/")
def root():
    return {"message": "Community Hub Management API", "status": "running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}