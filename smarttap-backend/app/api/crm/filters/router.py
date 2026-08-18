from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.crm.filters.service import filter_customers

router = APIRouter(
    prefix="/filters",
    tags=["Filters"]
)


@router.get("/customers")
def get_filtered_customers(
    company: str = None,
    status: str = None,
    customer_type: str = None,
    source: str = None,
    db: Session = Depends(get_db)
):

    return filter_customers(
        db,
        company,
        status,
        customer_type,
        source
    )