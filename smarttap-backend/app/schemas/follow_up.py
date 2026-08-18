from datetime import date, time, datetime
from pydantic import BaseModel, ConfigDict


# ==========================================
# Create Follow-up
# ==========================================
class FollowUpCreate(BaseModel):
    customer_id: int
    followup_date: date
    followup_time: time
    priority: str = "Medium"
    status: str = "Pending"
    assigned_to: str | None = None
    remarks: str | None = None


# ==========================================
# Update Follow-up
# ==========================================
class FollowUpUpdate(BaseModel):
    followup_date: date | None = None
    followup_time: time | None = None
    priority: str | None = None
    status: str | None = None
    assigned_to: str | None = None
    remarks: str | None = None


# ==========================================
# Response
# ==========================================
class FollowUpResponse(BaseModel):
    id: int
    customer_id: int
    followup_date: date
    followup_time: time
    priority: str
    status: str
    assigned_to: str | None
    remarks: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)