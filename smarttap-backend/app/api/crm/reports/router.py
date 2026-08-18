from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from .service import (
    dashboard_report,
    lead_report,
    customer_report,
    appointment_report,
    followup_report,
    source_report,
)

router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    return dashboard_report(db)


@router.get("/leads")
def leads(db: Session = Depends(get_db)):
    return lead_report(db)


@router.get("/customers")
def customers(db: Session = Depends(get_db)):
    return customer_report(db)


@router.get("/appointments")
def appointments(db: Session = Depends(get_db)):
    return appointment_report(db)


@router.get("/followups")
def followups(db: Session = Depends(get_db)):
    return followup_report(db)


@router.get("/sources")
def sources(db: Session = Depends(get_db)):
    return source_report(db)