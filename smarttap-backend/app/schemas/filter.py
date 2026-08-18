from typing import Optional
from pydantic import BaseModel


class CustomerFilter(BaseModel):
    company: Optional[str] = None
    status: Optional[str] = None
    customer_type: Optional[str] = None
    source: Optional[str] = None