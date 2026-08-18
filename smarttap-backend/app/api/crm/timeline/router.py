from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.crm.timeline.service import get_activities

router = APIRouter(
    prefix="/timeline",
    tags=["Timeline"]
)


@router.get("/")
def timeline(
    db: Session = Depends(get_db)
):
    return get_activities(db)