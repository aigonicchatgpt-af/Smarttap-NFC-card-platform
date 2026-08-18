from sqlalchemy.orm import Session

from app.models.customer_note import CustomerNote
from app.schemas.customer_note import (
    CustomerNoteCreate,
    CustomerNoteUpdate,
)


# ==========================================
# Create Note
# ==========================================
def create_note(
    db: Session,
    note: CustomerNoteCreate
):
    db_note = CustomerNote(
        customer_id=note.customer_id,
        note=note.note,
    )

    db.add(db_note)
    db.commit()
    db.refresh(db_note)

    return db_note


# ==========================================
# Get All Notes
# ==========================================
def get_notes(db: Session):
    return db.query(CustomerNote).all()


# ==========================================
# Get Single Note
# ==========================================
def get_note(
    db: Session,
    note_id: int
):
    return (
        db.query(CustomerNote)
        .filter(CustomerNote.id == note_id)
        .first()
    )


# ==========================================
# Update Note
# ==========================================
def update_note(
    db: Session,
    note_id: int,
    note: CustomerNoteUpdate
):
    db_note = (
        db.query(CustomerNote)
        .filter(CustomerNote.id == note_id)
        .first()
    )

    if not db_note:
        return None

    db_note.note = note.note

    db.commit()
    db.refresh(db_note)

    return db_note


# ==========================================
# Delete Note
# ==========================================
def delete_note(
    db: Session,
    note_id: int
):
    db_note = (
        db.query(CustomerNote)
        .filter(CustomerNote.id == note_id)
        .first()
    )

    if not db_note:
        return None

    db.delete(db_note)
    db.commit()

    return {"message": "Customer note deleted successfully"}