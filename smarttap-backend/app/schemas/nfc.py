from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


# ==========================================
# Create NFC
# ==========================================
class NFCCreate(BaseModel):
    card_id: int
    tag_uid: str
    serial_number: Optional[str] = None


# ==========================================
# Update NFC
# ==========================================
class NFCUpdate(BaseModel):
    tag_uid: Optional[str] = None
    serial_number: Optional[str] = None
    is_active: Optional[bool] = None


# ==========================================
# NFC Response
# ==========================================
class NFCResponse(BaseModel):
    id: int
    card_id: int
    tag_uid: str
    serial_number: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)