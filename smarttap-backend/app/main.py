from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.database import Base, engine


# =========================================================
# MODELS
# =========================================================

from app.models.user import User
from app.models.company import Company
from app.models.profile import Profile
from app.models.card import Card
from app.models.analytics import Analytics
from app.models.lead import Lead
from app.models.customer import Customer
from app.models.customer_note import CustomerNote
from app.models.follow_up import FollowUp
from app.models.document import Document
from app.models.password_reset_otp import PasswordResetOTP


# =========================================================
# ROUTERS
# =========================================================

# Authentication
from app.api.auth.router import router as auth_router

# Users
from app.api.users.router import router as user_router

# Companies
from app.api.companies.router import router as company_router

# Profiles
from app.api.profiles.router import router as profile_router

# SmartTap
from app.api.smarttap.router import router as smarttap_router
from app.api.smarttap.nfc import router as nfc_router
from app.api.smarttap.share import router as share_router
from app.api.smarttap.qr import router as qr_router

# Analytics
from app.api.analytics.router import router as analytics_router

# Notifications
from app.api.notifications.router import router as notification_router

# Upload
from app.api.upload.router import router as upload_router

# AI
from app.api.ai.router import router as ai_router


# =========================================================
# CRM ROUTERS
# =========================================================

from app.api.crm.leads.router import router as lead_router

from app.api.crm.appointments.router import (
    router as appointment_router,
)

from app.api.crm.appointments.calendar import (
    router as calendar_router,
)

from app.api.crm.customers.router import (
    router as customer_router,
)

from app.api.crm.customer_notes.router import (
    router as customer_note_router,
)

from app.api.crm.follow_ups.router import (
    router as followup_router,
)

from app.api.crm.documents.router import (
    router as document_router,
)

from app.api.crm.search.router import (
    router as search_router,
)

from app.api.crm.dashboards.router import (
    router as dashboard_router,
)

from app.api.crm.filters.router import (
    router as filter_router,
)

from app.api.crm.timeline.router import (
    router as timeline_router,
)

from app.api.crm.reports.router import (
    router as reports_router,
)


# =========================================================
# CREATE DATABASE TABLES
# =========================================================

Base.metadata.create_all(
    bind=engine,
)


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="SmartTap API",
    description=(
        "Backend API for SmartTap by "
        "AiGONIC Innovations Pvt. Ltd."
    ),
    version="1.0.0",
)


# =========================================================
# CORS
# =========================================================

allowed_origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# STATIC FILES
# =========================================================

app.mount(
    "/uploads",
    StaticFiles(
        directory="uploads",
        check_dir=False,
    ),
    name="uploads",
)


# =========================================================
# AUTH ROUTES
# =========================================================

app.include_router(
    auth_router
)


# =========================================================
# USER ROUTES
# =========================================================

app.include_router(
    user_router
)


# =========================================================
# COMPANY ROUTES
# =========================================================

app.include_router(
    company_router
)


# =========================================================
# PROFILE ROUTES
# =========================================================

app.include_router(
    profile_router
)


# =========================================================
# SMARTTAP ROUTES
# =========================================================

app.include_router(
    smarttap_router
)

app.include_router(
    nfc_router
)

app.include_router(
    share_router
)

app.include_router(
    qr_router
)


# =========================================================
# ANALYTICS ROUTES
# =========================================================

app.include_router(
    analytics_router
)


# =========================================================
# AI ROUTES
# =========================================================

app.include_router(
    ai_router
)


# =========================================================
# CRM ROUTES
# =========================================================

app.include_router(
    lead_router
)

app.include_router(
    appointment_router
)

app.include_router(
    calendar_router
)

app.include_router(
    customer_router
)

app.include_router(
    customer_note_router
)

app.include_router(
    followup_router
)

app.include_router(
    document_router
)

app.include_router(
    search_router
)

app.include_router(
    dashboard_router
)

app.include_router(
    filter_router
)

app.include_router(
    timeline_router
)

app.include_router(
    reports_router
)


# =========================================================
# NOTIFICATIONS
# =========================================================

app.include_router(
    notification_router
)


# =========================================================
# UPLOAD
# =========================================================

app.include_router(
    upload_router
)


# =========================================================
# ROOT
# =========================================================

@app.get(
    "/",
    tags=["System"],
)
def home():
    return {
        "message": "Welcome to SmartTap API",
        "status": "running",
        "version": "1.0.0",
        "company": (
            "AiGONIC Innovations Pvt. Ltd."
        ),
    }


# =========================================================
# HEALTH
# =========================================================

@app.get(
    "/health",
    tags=["System"],
)
def health_check():
    return {
        "status": "healthy",
        "service": "SmartTap API",
    }