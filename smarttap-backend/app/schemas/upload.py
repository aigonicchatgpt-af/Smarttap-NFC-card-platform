from pydantic import BaseModel
from datetime import datetime


class UploadResponse(BaseModel):

    id: int
    file_name: str
    original_name: str
    file_type: str
    file_path: str
    created_at: datetime

    class Config:
        from_attributes = True