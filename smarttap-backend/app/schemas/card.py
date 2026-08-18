from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# ==========================================
# Create Card
# ==========================================
class CardCreate(BaseModel):

    company_id: int
    profile_id: int

    card_name: str
    slug: str

    theme: Optional[str] = "default"

    primary_color: Optional[str] = "#0193A9"
    secondary_color: Optional[str] = "#E29C21"

    is_public: Optional[bool] = True


# ==========================================
# Update Card
# ==========================================
class CardUpdate(BaseModel):

    card_name: Optional[str] = None

    slug: Optional[str] = None

    theme: Optional[str] = None

    primary_color: Optional[str] = None

    secondary_color: Optional[str] = None

    is_active: Optional[bool] = None

    is_public: Optional[bool] = None


# ==========================================
# Card Response
# ==========================================
class CardResponse(BaseModel):

    id: int

    user_id: int
    company_id: int
    profile_id: int

    card_name: str
    slug: str

    theme: str

    primary_color: str
    secondary_color: str

    is_active: bool
    is_public: bool

    total_views: int
    total_taps: int
    total_shares: int

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True