from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class LeadCreate(BaseModel):
    card_id: int
    name: str
    email: EmailStr
    phone: str
    company: Optional[str] = None
    message: Optional[str] = None


class LeadUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    message: Optional[str] = None
    status: Optional[str] = None


class LeadResponse(BaseModel):
    id: int
    card_id: int
    full_name: str
    email: str | None = None
    phone: str | None = None
    company: str | None = None
    message: str | None = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True