from pydantic import BaseModel, EmailStr
from typing import Optional


# ==========================================
# Create Profile
# ==========================================
class ProfileCreate(BaseModel):

    full_name: str

    designation: Optional[str] = None

    department: Optional[str] = None

    bio: Optional[str] = None

    phone: Optional[str] = None

    email: Optional[EmailStr] = None

    website: Optional[str] = None

    address: Optional[str] = None

    profile_image: Optional[str] = None

    cover_image: Optional[str] = None

    slug: str

    whatsapp: Optional[str] = None

    linkedin: Optional[str] = None

    github: Optional[str] = None

    instagram: Optional[str] = None

    facebook: Optional[str] = None

    twitter: Optional[str] = None

    youtube: Optional[str] = None

    map_url: Optional[str] = None

    qr_code: Optional[str] = None

    nfc_uid: Optional[str] = None

    company_id: int


# ==========================================
# Update Profile
# ==========================================
class ProfileUpdate(BaseModel):

    full_name: Optional[str] = None

    designation: Optional[str] = None

    department: Optional[str] = None

    bio: Optional[str] = None

    phone: Optional[str] = None

    email: Optional[EmailStr] = None

    website: Optional[str] = None

    address: Optional[str] = None

    profile_image: Optional[str] = None

    cover_image: Optional[str] = None

    slug: Optional[str] = None

    whatsapp: Optional[str] = None

    linkedin: Optional[str] = None

    github: Optional[str] = None

    instagram: Optional[str] = None

    facebook: Optional[str] = None

    twitter: Optional[str] = None

    youtube: Optional[str] = None

    map_url: Optional[str] = None

    qr_code: Optional[str] = None

    nfc_uid: Optional[str] = None

    company_id: Optional[int] = None


# ==========================================
# Profile Response
# ==========================================
class ProfileResponse(BaseModel):

    id: int

    user_id: int

    company_id: int

    full_name: str

    designation: Optional[str]

    department: Optional[str]

    bio: Optional[str]

    phone: Optional[str]

    email: Optional[EmailStr]

    website: Optional[str]

    address: Optional[str]

    profile_image: Optional[str]

    cover_image: Optional[str]

    slug: str

    whatsapp: Optional[str]

    linkedin: Optional[str]

    github: Optional[str]

    instagram: Optional[str]

    facebook: Optional[str]

    twitter: Optional[str]

    youtube: Optional[str]

    map_url: Optional[str]

    qr_code: Optional[str]

    nfc_uid: Optional[str]

    class Config:
        from_attributes = True