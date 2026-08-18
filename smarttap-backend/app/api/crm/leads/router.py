from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.lead import (
    LeadCreate,
    LeadUpdate,
    LeadResponse
)

from app.api.crm.leads.service import (
    create_lead,
    get_leads,
    get_lead,
    update_lead,
    delete_lead
)

router = APIRouter(
    prefix="/leads",
    tags=["Leads"]
)


@router.post("/", response_model=LeadResponse)
def create(lead: LeadCreate, db: Session = Depends(get_db)):
    return create_lead(db, lead)


@router.get("/", response_model=list[LeadResponse])
def read_all(db: Session = Depends(get_db)):
    return get_leads(db)


@router.get("/{lead_id}", response_model=LeadResponse)
def read_one(lead_id: int, db: Session = Depends(get_db)):

    lead = get_lead(db, lead_id)

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return lead


@router.put("/{lead_id}", response_model=LeadResponse)
def update(
    lead_id: int,
    lead: LeadUpdate,
    db: Session = Depends(get_db)
):

    updated = update_lead(db, lead_id, lead)

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return updated


@router.delete("/{lead_id}")
def remove(
    lead_id: int,
    db: Session = Depends(get_db)
):

    deleted = delete_lead(db, lead_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return {
        "message": "Lead deleted successfully"
    }