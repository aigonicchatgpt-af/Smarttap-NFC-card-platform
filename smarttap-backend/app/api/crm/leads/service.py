from sqlalchemy.orm import Session

from app.models.lead import Lead
from app.schemas.lead import (
    LeadCreate,
    LeadUpdate,
)

from app.services.activity_logger import (
    log_activity,
)

from app.services.notification_service import (
    send_notification,
)


# ==========================================================
# CREATE LEAD
# ==========================================================

def create_lead(
    db: Session,
    lead: LeadCreate,
):
    db_lead = Lead(
        card_id=lead.card_id,

        full_name=lead.name,

        email=lead.email,

        phone=lead.phone,

        company=lead.company,

        message=lead.message,

        source="SmartTap",

        priority="Medium",

        status="New",
    )

    db.add(db_lead)

    db.commit()

    db.refresh(db_lead)


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Lead",

            action="Create",

            description=(
                f"Lead '{db_lead.full_name}' "
                "was created"
            ),
        )

    except Exception as error:
        print(
            "Lead activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="New Lead",

            message=(
                f"Lead '{db_lead.full_name}' "
                "has been created."
            ),

            notification_type="Lead",
        )

    except Exception as error:
        print(
            "Lead notification failed:",
            error,
        )


    return db_lead


# ==========================================================
# GET ALL LEADS
# ==========================================================

def get_leads(
    db: Session,
):
    return (
        db.query(Lead)
        .order_by(
            Lead.created_at.desc()
        )
        .all()
    )


# ==========================================================
# GET LEAD BY ID
# ==========================================================

def get_lead(
    db: Session,
    lead_id: int,
):
    return (
        db.query(Lead)
        .filter(
            Lead.id == lead_id
        )
        .first()
    )


# ==========================================================
# UPDATE LEAD
# ==========================================================

def update_lead(
    db: Session,
    lead_id: int,
    lead: LeadUpdate,
):
    db_lead = get_lead(
        db,
        lead_id,
    )

    if db_lead is None:
        return None


    update_data = (
        lead.model_dump(
            exclude_unset=True
        )
    )


    for key, value in (
        update_data.items()
    ):
        setattr(
            db_lead,
            key,
            value,
        )


    db.commit()

    db.refresh(db_lead)


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Lead",

            action="Update",

            description=(
                f"Lead '{db_lead.full_name}' "
                "was updated"
            ),
        )

    except Exception as error:
        print(
            "Lead update activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="Lead Updated",

            message=(
                f"Lead '{db_lead.full_name}' "
                "was updated."
            ),

            notification_type="Lead",
        )

    except Exception as error:
        print(
            "Lead update notification failed:",
            error,
        )


    return db_lead


# ==========================================================
# DELETE LEAD
# ==========================================================

def delete_lead(
    db: Session,
    lead_id: int,
):
    db_lead = get_lead(
        db,
        lead_id,
    )

    if db_lead is None:
        return False


    lead_name = (
        db_lead.full_name
    )


    db.delete(
        db_lead
    )

    db.commit()


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Lead",

            action="Delete",

            description=(
                f"Lead '{lead_name}' "
                "was deleted"
            ),
        )

    except Exception as error:
        print(
            "Lead delete activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="Lead Deleted",

            message=(
                f"Lead '{lead_name}' "
                "was deleted."
            ),

            notification_type="Lead",
        )

    except Exception as error:
        print(
            "Lead delete notification failed:",
            error,
        )


    return True