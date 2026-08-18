from datetime import date, time, datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


# ==========================================
# Create Appointment Schema
# ==========================================
class AppointmentCreate(BaseModel):
    card_id: int
    lead_id: Optional[int] = None

    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    meeting_date: date
    meeting_time: time

    purpose: Optional[str] = None


# ==========================================
# Update Appointment Schema
# ==========================================
class AppointmentUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    meeting_date: Optional[date] = None
    meeting_time: Optional[time] = None

    purpose: Optional[str] = None

    status: Optional[str] = None


# ==========================================
# Response Schema
# ==========================================
class AppointmentResponse(BaseModel):
    id: int
    card_id: int
    lead_id: Optional[int] = None

    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    meeting_date: date
    meeting_time: time

    purpose: Optional[str] = None

    status: str

    created_at: datetime

    class Config:
        from_attributes = True