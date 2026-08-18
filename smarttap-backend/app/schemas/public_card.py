from pydantic import BaseModel
from typing import Optional


class PublicCardResponse(BaseModel):
    card_name: str
    theme: str
    primary_color: str
    secondary_color: str

    full_name: str
    designation: Optional[str] = None
    department: Optional[str] = None

    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None

    bio: Optional[str] = None
    address: Optional[str] = None

    profile_image: Optional[str] = None

    whatsapp: Optional[str] = None
    linkedin: Optional[str] = None
    instagram: Optional[str] = None
    facebook: Optional[str] = None
    twitter: Optional[str] = None
    youtube: Optional[str] = None

    map_url: Optional[str] = None

    company_name: Optional[str] = None
    company_logo: Optional[str] = None

    qr_url: Optional[str] = None

    class Config:
        from_attributes = True