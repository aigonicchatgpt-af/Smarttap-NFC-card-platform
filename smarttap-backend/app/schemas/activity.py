from datetime import datetime
from pydantic import BaseModel


class ActivityResponse(BaseModel):
    id: int
    module: str
    action: str
    description: str
    performed_by: str
    created_at: datetime

    class Config:
        from_attributes = True