from typing import List, Optional

from pydantic import BaseModel


# =========================================================
# DASHBOARD METRICS
# =========================================================

class DashboardMetrics(BaseModel):
    total_profile_views: int
    total_leads: int
    qualified_leads: int
    active_customers: int
    lead_conversion: float

    total_companies: int
    total_cards: int
    total_documents: int

    today_appointments: int
    pending_followups: int


# =========================================================
# WEEKLY ANALYTICS
# =========================================================

class WeeklyAnalyticsItem(BaseModel):
    day: str
    views: int
    leads: int


# =========================================================
# RECENT ACTIVITY
# =========================================================

class RecentActivityItem(BaseModel):
    id: str
    type: str
    title: str
    description: str
    created_at: Optional[str] = None


# =========================================================
# TOP CARD
# =========================================================

class TopCardItem(BaseModel):
    id: int
    name: str
    type: str

    views: int
    taps: int
    shares: int
    leads: int

    conversion: float
    initials: str


# =========================================================
# CURRENT USER
# =========================================================

class DashboardUser(BaseModel):
    id: int
    full_name: str
    email: str
    role: Optional[str] = None


# =========================================================
# DASHBOARD DATA
# =========================================================

class DashboardData(BaseModel):
    metrics: DashboardMetrics

    weekly_analytics: List[WeeklyAnalyticsItem]

    recent_activity: List[RecentActivityItem]

    top_cards: List[TopCardItem]

    user: DashboardUser


# =========================================================
# FINAL RESPONSE
# =========================================================

class DashboardResponse(BaseModel):
    success: bool
    data: DashboardData