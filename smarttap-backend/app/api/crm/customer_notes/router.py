from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.customer_note import (
    CustomerNoteCreate,
    CustomerNoteUpdate,
    CustomerNoteResponse,
)

from app.api.crm.customer_notes.service import (
    create_note,
    get_notes,
    get_note,
    update_note,
    delete_note,
)

router = APIRouter(
    prefix="/customer-notes",
    tags=["Customer Notes"]
)


# ==========================================
# Create Customer Note
# ==========================================
@router.post("/", response_model=CustomerNoteResponse)
def create(
    note: CustomerNoteCreate,
    db: Session = Depends(get_db)
):
    return create_note(db, note)


# ==========================================
# Get All Customer Notes
# ==========================================
@router.get("/", response_model=list[CustomerNoteResponse])
def get_all(
    db: Session = Depends(get_db)
):
    return get_notes(db)


# ==========================================
# Get Customer Note By ID
# ==========================================
@router.get("/{note_id}", response_model=CustomerNoteResponse)
def get_one(
    note_id: int,
    db: Session = Depends(get_db)
):
    note = get_note(db, note_id)

    if not note:
        raise HTTPException(
            status_code=404,
            detail="Customer note not found"
        )

    return note


# ==========================================
# Update Customer Note
# ==========================================
@router.put("/{note_id}", response_model=CustomerNoteResponse)
def update(
    note_id: int,
    note: CustomerNoteUpdate,
    db: Session = Depends(get_db)
):
    updated = update_note(
        db,
        note_id,
        note
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Customer note not found"
        )

    return updated


# ==========================================
# Delete Customer Note
# ==========================================
@router.delete("/{note_id}")
def delete(
    note_id: int,
    db: Session = Depends(get_db)
):
    deleted = delete_note(
        db,
        note_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Customer note not found"
        )

    return deleted