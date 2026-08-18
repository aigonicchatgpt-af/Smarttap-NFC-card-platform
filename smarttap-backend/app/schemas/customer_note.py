from datetime import datetime
from pydantic import BaseModel, ConfigDict


# ==========================================
# Create Customer Note
# ==========================================
class CustomerNoteCreate(BaseModel):
    customer_id: int
    note: str


# ==========================================
# Update Customer Note
# ==========================================
class CustomerNoteUpdate(BaseModel):
    note: str


# ==========================================
# Response Schema
# ==========================================
class CustomerNoteResponse(BaseModel):
    id: int
    customer_id: int
    note: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)