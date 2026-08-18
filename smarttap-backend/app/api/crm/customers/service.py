from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
)

from app.services.activity_logger import (
    log_activity,
)

from app.services.notification_service import (
    send_notification,
)

from app.services.email_service import (
    send_email,
)


# ==========================================================
# CREATE CUSTOMER
# ==========================================================

def create_customer(
    db: Session,
    customer: CustomerCreate,
):
    db_customer = Customer(
        company_id=customer.company_id,
        lead_id=customer.lead_id,
        appointment_id=customer.appointment_id,

        full_name=customer.full_name,
        email=customer.email,
        phone=customer.phone,
        company=customer.company,

        customer_type=customer.customer_type,
        status=customer.status,
        source=customer.source,

        notes=customer.notes,
    )

    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)


    # ======================================================
    # WELCOME EMAIL
    # ======================================================

    if db_customer.email:
        try:
            send_email(
                recipient=db_customer.email,

                subject=(
                    "Welcome to AiGONIC SmartTap"
                ),

                body=f"""
Hello {db_customer.full_name},

Welcome to AiGONIC SmartTap CRM.

Your customer profile has been created successfully.

Thank You,
AiGONIC Team
""",
            )

        except Exception as error:
            print(
                "Customer welcome email failed:",
                error,
            )


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Customer",

            action="Create",

            description=(
                f"Customer "
                f"'{db_customer.full_name}' "
                f"was created"
            ),
        )

    except Exception as error:
        print(
            "Customer activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="New Customer",

            message=(
                f"Customer "
                f"'{db_customer.full_name}' "
                f"has been created."
            ),

            notification_type="Customer",
        )

    except Exception as error:
        print(
            "Customer notification failed:",
            error,
        )


    return db_customer


# ==========================================================
# GET ALL CUSTOMERS
# ==========================================================

def get_customers(
    db: Session,
):
    return (
        db.query(Customer)
        .order_by(
            Customer.created_at.desc()
        )
        .all()
    )


# ==========================================================
# GET CUSTOMER BY ID
# ==========================================================

def get_customer(
    db: Session,
    customer_id: int,
):
    return (
        db.query(Customer)
        .filter(
            Customer.id == customer_id
        )
        .first()
    )


# ==========================================================
# UPDATE CUSTOMER
# ==========================================================

def update_customer(
    db: Session,
    customer_id: int,
    customer: CustomerUpdate,
):
    db_customer = get_customer(
        db,
        customer_id,
    )

    if db_customer is None:
        return None


    update_data = (
        customer.model_dump(
            exclude_unset=True
        )
    )


    for key, value in (
        update_data.items()
    ):
        setattr(
            db_customer,
            key,
            value,
        )


    db.commit()
    db.refresh(db_customer)


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Customer",

            action="Update",

            description=(
                f"Customer "
                f"'{db_customer.full_name}' "
                f"was updated"
            ),
        )

    except Exception as error:
        print(
            "Customer update activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="Customer Updated",

            message=(
                f"Customer "
                f"'{db_customer.full_name}' "
                f"was updated."
            ),

            notification_type="Customer",
        )

    except Exception as error:
        print(
            "Customer update notification failed:",
            error,
        )


    return db_customer


# ==========================================================
# DELETE CUSTOMER
# ==========================================================

def delete_customer(
    db: Session,
    customer_id: int,
):
    db_customer = get_customer(
        db,
        customer_id,
    )

    if db_customer is None:
        return False


    customer_name = (
        db_customer.full_name
    )


    db.delete(
        db_customer
    )

    db.commit()


    # ======================================================
    # ACTIVITY LOG
    # ======================================================

    try:
        log_activity(
            db=db,

            module="Customer",

            action="Delete",

            description=(
                f"Customer "
                f"'{customer_name}' "
                f"was deleted"
            ),
        )

    except Exception as error:
        print(
            "Customer delete activity log failed:",
            error,
        )


    # ======================================================
    # NOTIFICATION
    # ======================================================

    try:
        send_notification(
            db=db,

            user_id=1,

            title="Customer Deleted",

            message=(
                f"Customer "
                f"'{customer_name}' "
                f"was deleted."
            ),

            notification_type="Customer",
        )

    except Exception as error:
        print(
            "Customer delete notification failed:",
            error,
        )


    return {
        "success": True,
        "message": "Customer deleted successfully",
    }