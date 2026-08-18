from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class DocumentCreate(BaseModel):
    customer_id: int
    file_name: str
    file_path: str
    file_type: Optional[str] = None


class DocumentResponse(BaseModel):
    id: int
    customer_id: int
    file_name: str
    file_path: str
    file_type: Optional[str] = None
    uploaded_at: datetime

    model_config = {
        "from_attributes": True
    }