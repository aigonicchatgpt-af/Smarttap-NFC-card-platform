from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# ==========================================
# Generate QR
# ==========================================
class QRGenerate(BaseModel):
    card_id: int


# ==========================================
# QR Response
# ==========================================
class QRResponse(BaseModel):

    id: int

    card_id: int

    qr_image: str

    qr_url: str

    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True