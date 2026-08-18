from sqlalchemy.orm import Session

from app.models.follow_up import FollowUp
from app.models.customer import Customer
from app.models.company import Company

from app.schemas.follow_up import (
    FollowUpCreate,
    FollowUpUpdate,
)

from app.services.activity_logger import log_activity
from app.services.notification_service import send_notification


# ==========================================================
# INTERNAL: GET CUSTOMER OWNED BY CURRENT USER
# ==========================================================

def get_owned_customer(
    db: Session,
    customer_id: int,
    current_user,
):
    return (
        db.query(Customer)
        .join(
            Company,
            Company.id == Customer.company_id,
        )
        .filter(
            Customer.id == customer_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )


# ==========================================================
# CREATE FOLLOW-UP
# ==========================================================

def create_followup(
    db: Session,
    followup: FollowUpCreate,
    current_user,
):
    customer = get_owned_customer(
        db,
        followup.customer_id,
        current_user,
    )

    if customer is None:
        return "CUSTOMER_NOT_FOUND"

    db_followup = FollowUp(
        customer_id=followup.customer_id,
        followup_date=followup.followup_date,
        followup_time=followup.followup_time,
        priority=followup.priority,
        status=followup.status,
        assigned_to=followup.assigned_to,
        remarks=followup.remarks,
    )

    db.add(db_followup)
    db.commit()
    db.refresh(db_followup)

    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    log_activity(
        db=db,
        module="Follow-up",
        action="Create",
        description=(
            f"Follow-up created for "
            f"'{customer.full_name}'"
        ),
    )

    # ======================================================
    # NOTIFICATION
    # ======================================================

    send_notification(
        db=db,
        user_id=current_user.id,
        title="New Follow-up",
        message=(
            f"Follow-up scheduled for "
            f"{customer.full_name} "
            f"on {db_followup.followup_date} "
            f"at {db_followup.followup_time}."
        ),
        notification_type="FollowUp",
    )

    return db_followup


# ==========================================================
# GET ALL FOLLOW-UPS FOR CURRENT USER
# ==========================================================

def get_followups(
    db: Session,
    current_user,
):
    return (
        db.query(FollowUp)
        .join(
            Customer,
            Customer.id == FollowUp.customer_id,
        )
        .join(
            Company,
            Company.id == Customer.company_id,
        )
        .filter(
            Company.owner_id == current_user.id
        )
        .order_by(
            FollowUp.followup_date.asc(),
            FollowUp.followup_time.asc(),
        )
        .all()
    )


# ==========================================================
# GET FOLLOW-UP BY ID
# ==========================================================

def get_followup(
    db: Session,
    followup_id: int,
    current_user,
):
    return (
        db.query(FollowUp)
        .join(
            Customer,
            Customer.id == FollowUp.customer_id,
        )
        .join(
            Company,
            Company.id == Customer.company_id,
        )
        .filter(
            FollowUp.id == followup_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )


# ==========================================================
# UPDATE FOLLOW-UP
# ==========================================================

def update_followup(
    db: Session,
    followup_id: int,
    followup: FollowUpUpdate,
    current_user,
):
    db_followup = get_followup(
        db,
        followup_id,
        current_user,
    )

    if db_followup is None:
        return None

    update_data = followup.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(
            db_followup,
            key,
            value,
        )

    db.commit()
    db.refresh(db_followup)

    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    log_activity(
        db=db,
        module="Follow-up",
        action="Update",
        description=(
            f"Follow-up {db_followup.id} was updated"
        ),
    )

    # ======================================================
    # NOTIFICATION
    # ======================================================

    send_notification(
        db=db,
        user_id=current_user.id,
        title="Follow-up Updated",
        message=(
            f"Follow-up ID "
            f"{db_followup.id} "
            f"has been updated."
        ),
        notification_type="FollowUp",
    )

    return db_followup


# ==========================================================
# DELETE FOLLOW-UP
# ==========================================================

def delete_followup(
    db: Session,
    followup_id: int,
    current_user,
):
    db_followup = get_followup(
        db,
        followup_id,
        current_user,
    )

    if db_followup is None:
        return None

    deleted_id = db_followup.id

    db.delete(db_followup)
    db.commit()

    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    log_activity(
        db=db,
        module="Follow-up",
        action="Delete",
        description=(
            f"Follow-up {deleted_id} was deleted"
        ),
    )

    # ======================================================
    # NOTIFICATION
    # ======================================================

    send_notification(
        db=db,
        user_id=current_user.id,
        title="Follow-up Deleted",
        message=(
            f"Follow-up ID "
            f"{deleted_id} "
            f"has been deleted."
        ),
        notification_type="FollowUp",
    )

    return {
        "success": True,
        "message": "Follow-up deleted successfully",
    }