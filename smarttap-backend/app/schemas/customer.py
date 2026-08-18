from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


# ==========================================
# Create Customer
# ==========================================
class CustomerCreate(BaseModel):
    company_id: int
    lead_id: Optional[int] = None
    appointment_id: Optional[int] = None

    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None

    customer_type: str = "Individual"
    status: str = "Active"
    source: str = "SmartTap"

    notes: Optional[str] = None


# ==========================================
# Update Customer
# ==========================================
class CustomerUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None

    customer_type: Optional[str] = None
    status: Optional[str] = None
    source: Optional[str] = None

    notes: Optional[str] = None


# ==========================================
# Response Customer
# ==========================================
class CustomerResponse(BaseModel):
    id: int

    company_id: int
    lead_id: Optional[int] = None
    appointment_id: Optional[int] = None

    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None

    customer_type: str
    status: str
    source: str

    notes: Optional[str] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True