from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class AnalyticsCreate(BaseModel):
    card_id: int
    event_type: str
    visitor_ip: Optional[str] = None
    device: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None


class AnalyticsResponse(BaseModel):
    id: int
    card_id: int
    event_type: str
    visitor_ip: Optional[str]
    device: Optional[str]
    browser: Optional[str]
    os: Optional[str]
    country: Optional[str]
    city: Optional[str]
    created_at: datetime

class AnalyticsSummary(BaseModel):

    total_views: int
    total_qr_scans: int
    total_nfc_taps: int
    total_shares: int

    class Config:
        from_attributes = True