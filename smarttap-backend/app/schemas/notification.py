from pydantic import BaseModel
from datetime import datetime


# ==========================================
# Create Notification
# ==========================================
class NotificationCreate(BaseModel):
    user_id: int
    title: str
    message: str
    type: str = "Info"


# ==========================================
# Update Notification
# ==========================================
class NotificationUpdate(BaseModel):
    is_read: bool


# ==========================================
# Response Schema
# ==========================================
class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True