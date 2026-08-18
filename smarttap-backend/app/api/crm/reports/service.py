from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.lead import Lead
from app.models.appointment import Appointment
from app.models.follow_up import FollowUp
from app.models.document import Document
from app.models.card import Card
from app.models.analytics import Analytics


# ==========================================================
# INTERNAL HELPERS
# ==========================================================

def _safe_count(value):
    return int(value or 0)


def _count_analytics_event(
    db: Session,
    event_type: str,
):
    return _safe_count(
        db.query(
            func.count(Analytics.id)
        )
        .filter(
            func.upper(
                Analytics.event_type
            ) == event_type.upper()
        )
        .scalar()
    )


def _conversion_rate(
    total_leads: int,
    converted_leads: int,
):
    if total_leads <= 0:
        return 0.0

    return round(
        (
            converted_leads
            / total_leads
        )
        * 100,
        2,
    )


# ==========================================================
# DASHBOARD / EXECUTIVE REPORT
# GET /reports/dashboard
# ==========================================================

def dashboard_report(
    db: Session,
):
    # ------------------------------------------------------
    # CRM COUNTS
    # ------------------------------------------------------

    total_customers = (
        db.query(Customer)
        .count()
    )

    active_customers = (
        db.query(Customer)
        .filter(
            func.lower(
                Customer.status
            ) == "active"
        )
        .count()
    )

    total_leads = (
        db.query(Lead)
        .count()
    )

    qualified_leads = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ) == "qualified"
        )
        .count()
    )

    converted_leads = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ).in_(
                [
                    "converted",
                    "won",
                ]
            )
        )
        .count()
    )

    total_appointments = (
        db.query(Appointment)
        .count()
    )

    total_followups = (
        db.query(FollowUp)
        .count()
    )

    total_documents = (
        db.query(Document)
        .count()
    )

    total_cards = (
        db.query(Card)
        .count()
    )

    active_cards = (
        db.query(Card)
        .filter(
            Card.is_active.is_(True)
        )
        .count()
    )

    public_cards = (
        db.query(Card)
        .filter(
            Card.is_public.is_(True)
        )
        .count()
    )

    # ------------------------------------------------------
    # ANALYTICS
    # ------------------------------------------------------

    total_views = (
        _count_analytics_event(
            db,
            "VIEW",
        )
    )

    total_qr_scans = (
        _count_analytics_event(
            db,
            "QR_SCAN",
        )
    )

    total_nfc_taps = (
        _count_analytics_event(
            db,
            "NFC_TAP",
        )
    )

    total_shares = (
        _count_analytics_event(
            db,
            "SHARE",
        )
    )

    total_phone_clicks = (
        _count_analytics_event(
            db,
            "PHONE_CLICK",
        )
    )

    total_email_clicks = (
        _count_analytics_event(
            db,
            "EMAIL_CLICK",
        )
    )

    total_whatsapp_clicks = (
        _count_analytics_event(
            db,
            "WHATSAPP_CLICK",
        )
    )

    total_website_clicks = (
        _count_analytics_event(
            db,
            "WEBSITE_CLICK",
        )
    )

    total_contact_saves = (
        _count_analytics_event(
            db,
            "CONTACT_SAVE",
        )
    )

    # ------------------------------------------------------
    # CONVERSION
    # ------------------------------------------------------

    conversion_rate = (
        _conversion_rate(
            total_leads,
            converted_leads,
        )
    )

    # ------------------------------------------------------
    # TOP CARDS
    # ------------------------------------------------------

    cards = (
        db.query(Card)
        .order_by(
            Card.created_at.desc()
        )
        .all()
    )

    top_cards = []

    for card in cards:

        views = (
            db.query(
                func.count(
                    Analytics.id
                )
            )
            .filter(
                Analytics.card_id
                == card.id,

                func.upper(
                    Analytics.event_type
                )
                == "VIEW"
            )
            .scalar()
            or 0
        )

        qr_scans = (
            db.query(
                func.count(
                    Analytics.id
                )
            )
            .filter(
                Analytics.card_id
                == card.id,

                func.upper(
                    Analytics.event_type
                )
                == "QR_SCAN"
            )
            .scalar()
            or 0
        )

        nfc_taps = (
            db.query(
                func.count(
                    Analytics.id
                )
            )
            .filter(
                Analytics.card_id
                == card.id,

                func.upper(
                    Analytics.event_type
                )
                == "NFC_TAP"
            )
            .scalar()
            or 0
        )

        shares = (
            db.query(
                func.count(
                    Analytics.id
                )
            )
            .filter(
                Analytics.card_id
                == card.id,

                func.upper(
                    Analytics.event_type
                )
                == "SHARE"
            )
            .scalar()
            or 0
        )

        interactions = (
            qr_scans
            + nfc_taps
            + shares
        )

        top_cards.append(
            {
                "id":
                    card.id,

                "card_name":
                    card.card_name,

                "slug":
                    card.slug,

                "is_active":
                    bool(
                        card.is_active
                    ),

                "is_public":
                    bool(
                        card.is_public
                    ),

                "views":
                    int(views),

                "qr_scans":
                    int(qr_scans),

                "nfc_taps":
                    int(nfc_taps),

                "shares":
                    int(shares),

                "interactions":
                    int(
                        interactions
                    ),

                "score":
                    int(
                        views
                        + interactions
                    ),
            }
        )

    top_cards.sort(
        key=lambda item:
            item["score"],
        reverse=True,
    )

    top_cards = (
        top_cards[:5]
    )

    # ------------------------------------------------------
    # RESPONSE
    # ------------------------------------------------------

    return {
        # CRM

        "total_customers":
            total_customers,

        "active_customers":
            active_customers,

        "total_leads":
            total_leads,

        "qualified_leads":
            qualified_leads,

        "converted_leads":
            converted_leads,

        "conversion_rate":
            conversion_rate,

        "total_appointments":
            total_appointments,

        "total_followups":
            total_followups,

        "total_documents":
            total_documents,

        # CARDS

        "total_cards":
            total_cards,

        "active_cards":
            active_cards,

        "public_cards":
            public_cards,

        # ANALYTICS

        "total_views":
            total_views,

        "total_qr_scans":
            total_qr_scans,

        "total_nfc_taps":
            total_nfc_taps,

        "total_shares":
            total_shares,

        "total_phone_clicks":
            total_phone_clicks,

        "total_email_clicks":
            total_email_clicks,

        "total_whatsapp_clicks":
            total_whatsapp_clicks,

        "total_website_clicks":
            total_website_clicks,

        "total_contact_saves":
            total_contact_saves,

        # REVENUE
        #
        # No reliable revenue field
        # exists in current models.

        "total_revenue": 0,

        # TOP CARDS

        "top_cards":
            top_cards,
    }


# ==========================================================
# LEAD REPORT
# GET /reports/leads
# ==========================================================

def lead_report(
    db: Session,
):
    total = (
        db.query(Lead)
        .count()
    )

    new = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ) == "new"
        )
        .count()
    )

    contacted = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ) == "contacted"
        )
        .count()
    )

    qualified = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ) == "qualified"
        )
        .count()
    )

    converted = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ).in_(
                [
                    "converted",
                    "won",
                ]
            )
        )
        .count()
    )

    lost = (
        db.query(Lead)
        .filter(
            func.lower(
                Lead.status
            ) == "lost"
        )
        .count()
    )

    return {
        "total":
            total,

        "new":
            new,

        "contacted":
            contacted,

        "qualified":
            qualified,

        "converted":
            converted,

        "lost":
            lost,

        "conversion_rate":
            _conversion_rate(
                total,
                converted,
            ),
    }


# ==========================================================
# CUSTOMER REPORT
# GET /reports/customers
# ==========================================================

def customer_report(
    db: Session,
):
    total = (
        db.query(Customer)
        .count()
    )

    active = (
        db.query(Customer)
        .filter(
            func.lower(
                Customer.status
            ) == "active"
        )
        .count()
    )

    inactive = (
        db.query(Customer)
        .filter(
            func.lower(
                Customer.status
            ) == "inactive"
        )
        .count()
    )

    business = (
        db.query(Customer)
        .filter(
            func.lower(
                Customer.customer_type
            ) == "business"
        )
        .count()
    )

    individual = (
        db.query(Customer)
        .filter(
            func.lower(
                Customer.customer_type
            ) == "individual"
        )
        .count()
    )

    return {
        "total":
            total,

        "active":
            active,

        "inactive":
            inactive,

        "business":
            business,

        "individual":
            individual,
    }


# ==========================================================
# APPOINTMENT REPORT
# GET /reports/appointments
# ==========================================================

def appointment_report(
    db: Session,
):
    today_count = (
        db.query(Appointment)
        .filter(
            func.date(
                Appointment.meeting_date
            )
            == date.today()
        )
        .count()
    )

    completed = (
        db.query(Appointment)
        .filter(
            func.lower(
                Appointment.status
            ) == "completed"
        )
        .count()
    )

    pending = (
        db.query(Appointment)
        .filter(
            func.lower(
                Appointment.status
            ) == "pending"
        )
        .count()
    )

    return {
        "today":
            today_count,

        "completed":
            completed,

        "pending":
            pending,
    }


# ==========================================================
# FOLLOW-UP REPORT
# GET /reports/followups
# ==========================================================

def followup_report(
    db: Session,
):
    pending = (
        db.query(FollowUp)
        .filter(
            func.lower(
                FollowUp.status
            ) == "pending"
        )
        .count()
    )

    completed = (
        db.query(FollowUp)
        .filter(
            func.lower(
                FollowUp.status
            ) == "completed"
        )
        .count()
    )

    overdue = (
        db.query(FollowUp)
        .filter(
            func.lower(
                FollowUp.status
            ) == "overdue"
        )
        .count()
    )

    return {
        "pending":
            pending,

        "completed":
            completed,

        "overdue":
            overdue,
    }


# ==========================================================
# LEAD SOURCE REPORT
# GET /reports/sources
# ==========================================================

def source_report(
    db: Session,
):
    rows = (
        db.query(
            Lead.source,

            func.count(
                Lead.id
            ).label(
                "count"
            ),
        )
        .group_by(
            Lead.source
        )
        .order_by(
            func.count(
                Lead.id
            ).desc()
        )
        .all()
    )

    return [
        {
            "source":
                source
                or "Unknown",

            "count":
                int(count),
        }

        for source, count
        in rows
    ]