from pydantic import BaseModel, EmailStr
from typing import Optional


class CompanyCreate(BaseModel):

    company_name: str
    email: EmailStr
    phone: str
    website: Optional[str] = None
    address: Optional[str] = None
    logo: Optional[str] = None


class CompanyUpdate(BaseModel):

    company_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    logo: Optional[str] = None


class CompanyResponse(BaseModel):

    id: int
    company_name: str
    email: EmailStr
    phone: str
    website: Optional[str]
    address: Optional[str]
    logo: Optional[str]

    class Config:
        from_attributes = True