from pydantic import BaseModel


# ==========================================
# Dashboard Report
# ==========================================
class DashboardReport(BaseModel):
    total_customers: int
    total_leads: int
    total_appointments: int
    total_followups: int
    total_documents: int


# ==========================================
# Lead Report
# ==========================================
class LeadReport(BaseModel):
    total: int
    new: int
    contacted: int
    qualified: int
    converted: int


# ==========================================
# Customer Report
# ==========================================
class CustomerReport(BaseModel):
    total: int
    active: int
    inactive: int
    business: int
    individual: int


# ==========================================
# Appointment Report
# ==========================================
class AppointmentReport(BaseModel):
    today: int
    completed: int
    pending: int


# ==========================================
# Follow-up Report
# ==========================================
class FollowupReport(BaseModel):
    pending: int
    completed: int
    overdue: int


# ==========================================
# Source Report
# ==========================================
class SourceReport(BaseModel):
    source: str
    count: int