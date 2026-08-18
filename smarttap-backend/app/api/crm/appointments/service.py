from sqlalchemy.orm import Session

from app.models.appointment import Appointment
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate

from app.services.activity_logger import log_activity
from app.services.notification_service import send_notification
from app.services.email_service import send_email
import asyncio

# ==========================================
# Create Appointment
# ==========================================
def create_appointment(db: Session, appointment: AppointmentCreate):

    db_appointment = Appointment(
        card_id=appointment.card_id,
        lead_id=appointment.lead_id,
        full_name=appointment.full_name,
        email=appointment.email,
        phone=appointment.phone,
        meeting_date=appointment.meeting_date,
        meeting_time=appointment.meeting_time,
        purpose=appointment.purpose,
        status="Pending"
    )

    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    asyncio.create_task(
    send_email(
        recipient=db_appointment.email,
        subject="Appointment Confirmation",
        body=f"""
Hello {db_appointment.full_name},

Your appointment has been confirmed.

Date:
{db_appointment.meeting_date}

Time:
{db_appointment.meeting_time}

Thank You,
AiGONIC Team
"""
    )
)

    # ==========================================
    # Activity Log
    # ==========================================
    log_activity(
        db=db,
        module="Appointment",
        action="Create",
        description=f"Appointment created for '{db_appointment.full_name}'",
    )

    # ==========================================
    # Notification
    # ==========================================
    send_notification(
        db=db,
        user_id=1,      # Replace with logged-in user's ID later
        title="Appointment Scheduled",
        message=(
            f"Appointment scheduled for "
            f"{db_appointment.full_name} "
            f"on {db_appointment.meeting_date} "
            f"at {db_appointment.meeting_time}."
        ),
        notification_type="Appointment",
    )

    return db_appointment


# ==========================================
# Get All Appointments
# ==========================================
def get_appointments(db: Session):
    return db.query(Appointment).all()


# ==========================================
# Get Appointment By ID
# ==========================================
def get_appointment(db: Session, appointment_id: int):
    return (
        db.query(Appointment)
        .filter(Appointment.id == appointment_id)
        .first()
    )


# ==========================================
# Update Appointment
# ==========================================
def update_appointment(
    db: Session,
    appointment_id: int,
    appointment: AppointmentUpdate
):

    db_appointment = get_appointment(db, appointment_id)

    if not db_appointment:
        return None

    update_data = appointment.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_appointment, key, value)

    db.commit()
    db.refresh(db_appointment)

    # ==========================================
    # Activity Log
    # ==========================================
    log_activity(
        db=db,
        module="Appointment",
        action="Update",
        description=f"Appointment updated for '{db_appointment.full_name}'",
    )

    # ==========================================
    # Notification
    # ==========================================
    send_notification(
        db=db,
        user_id=1,
        title="Appointment Updated",
        message=(
            f"Appointment for "
            f"{db_appointment.full_name} "
            f"was updated."
        ),
        notification_type="Appointment",
    )

    return db_appointment


# ==========================================
# Delete Appointment
# ==========================================
def delete_appointment(
    db: Session,
    appointment_id: int
):

    db_appointment = get_appointment(db, appointment_id)

    if not db_appointment:
        return None

    appointment_name = db_appointment.full_name

    db.delete(db_appointment)
    db.commit()

    # ==========================================
    # Activity Log
    # ==========================================
    log_activity(
        db=db,
        module="Appointment",
        action="Delete",
        description=f"Appointment deleted for '{appointment_name}'",
    )

    # ==========================================
    # Notification
    # ==========================================
    send_notification(
        db=db,
        user_id=1,
        title="Appointment Deleted",
        message=f"Appointment for '{appointment_name}' was deleted.",
        notification_type="Appointment",
    )

    return {
        "message": "Appointment deleted successfully"
    }