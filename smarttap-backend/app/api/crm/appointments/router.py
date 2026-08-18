from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
)
from app.api.crm.appointments.service import (
    create_appointment,
    get_appointments,
    get_appointment,
    update_appointment,
    delete_appointment,
)

router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"]
)


# -----------------------------
# Create Appointment
# -----------------------------
@router.post("/", response_model=AppointmentResponse)
def create(
    appointment: AppointmentCreate,
    db: Session = Depends(get_db)
):
    return create_appointment(db, appointment)


# -----------------------------
# Get All Appointments
# -----------------------------
@router.get("/", response_model=list[AppointmentResponse])
def get_all(db: Session = Depends(get_db)):
    return get_appointments(db)


# -----------------------------
# Get Appointment By ID
# -----------------------------
@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_one(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    appointment = get_appointment(db, appointment_id)

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    return appointment


# -----------------------------
# Update Appointment
# -----------------------------
@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update(
    appointment_id: int,
    appointment: AppointmentUpdate,
    db: Session = Depends(get_db)
):
    updated = update_appointment(
        db,
        appointment_id,
        appointment,
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    return updated


# -----------------------------
# Delete Appointment
# -----------------------------
@router.delete("/{appointment_id}")
def delete(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    deleted = delete_appointment(db, appointment_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    return deleted