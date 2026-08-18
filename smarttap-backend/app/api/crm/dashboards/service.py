from datetime import (
    date,
    datetime,
    timedelta,
)

from sqlalchemy.orm import Session


from app.models.user import User
from app.models.company import Company
from app.models.customer import Customer
from app.models.lead import Lead
from app.models.card import Card
from app.models.analytics import Analytics
from app.models.document import Document
from app.models.follow_up import FollowUp
from app.models.appointment import Appointment


# =========================================================
# HELPERS
# =========================================================

def calculate_percentage(
    value: int,
    total: int,
) -> float:
    if total <= 0:
        return 0.0

    return round(
        (value / total) * 100,
        1,
    )


def get_initials(
    value: str,
) -> str:
    if not value:
        return "?"

    parts = [
        part
        for part in value.strip().split()
        if part
    ]

    if not parts:
        return "?"

    return "".join(
        part[0].upper()
        for part in parts[:2]
    )


# =========================================================
# DASHBOARD
# =========================================================

def get_dashboard(
    db: Session,
    current_user: User,
):
    # =====================================================
    # CURRENT USER COMPANIES
    # =====================================================

    companies = (
        db.query(Company)
        .filter(
            Company.owner_id
            == current_user.id
        )
        .all()
    )

    company_ids = [
        company.id
        for company in companies
    ]

    # =====================================================
    # CURRENT USER CARDS
    # =====================================================

    cards = (
        db.query(Card)
        .filter(
            Card.user_id
            == current_user.id
        )
        .all()
    )

    card_ids = [
        card.id
        for card in cards
    ]

    # =====================================================
    # CURRENT USER LEADS
    # =====================================================

    if card_ids:
        leads = (
            db.query(Lead)
            .filter(
                Lead.card_id.in_(
                    card_ids
                )
            )
            .order_by(
                Lead.created_at.desc()
            )
            .all()
        )
    else:
        leads = []

    # =====================================================
    # CURRENT USER CUSTOMERS
    # =====================================================

    if company_ids:
        customers = (
            db.query(Customer)
            .filter(
                Customer.company_id.in_(
                    company_ids
                )
            )
            .all()
        )
    else:
        customers = []

    customer_ids = [
        customer.id
        for customer in customers
    ]

    # =====================================================
    # CURRENT USER DOCUMENTS
    # =====================================================

    if customer_ids:
        total_documents = (
            db.query(Document)
            .filter(
                Document.customer_id.in_(
                    customer_ids
                )
            )
            .count()
        )
    else:
        total_documents = 0

    # =====================================================
    # CURRENT USER APPOINTMENTS
    # =====================================================

    if card_ids:
        appointments = (
            db.query(Appointment)
            .filter(
                Appointment.card_id.in_(
                    card_ids
                )
            )
            .order_by(
                Appointment.created_at.desc()
            )
            .all()
        )
    else:
        appointments = []

    today_appointments = sum(
        1
        for appointment in appointments
        if (
            appointment.meeting_date
            == date.today()
        )
    )

    # =====================================================
    # CURRENT USER FOLLOW UPS
    # =====================================================

    if customer_ids:
        followups = (
            db.query(FollowUp)
            .filter(
                FollowUp.customer_id.in_(
                    customer_ids
                )
            )
            .all()
        )
    else:
        followups = []

    pending_followups = sum(
        1
        for followup in followups
        if (
            (followup.status or "")
            .strip()
            .lower()
            == "pending"
        )
    )

    # =====================================================
    # PROFILE VIEWS
    # =====================================================

    total_profile_views = sum(
        card.total_views or 0
        for card in cards
    )

    # =====================================================
    # TOTAL LEADS
    # =====================================================

    total_leads = len(leads)

    # =====================================================
    # QUALIFIED LEADS
    # =====================================================

    qualified_statuses = {
        "qualified",
        "converted",
        "won",
    }

    qualified_leads = sum(
        1
        for lead in leads
        if (
            (lead.status or "")
            .strip()
            .lower()
            in qualified_statuses
        )
    )

    # =====================================================
    # ACTIVE CUSTOMERS
    # =====================================================

    active_customers = sum(
        1
        for customer in customers
        if (
            (customer.status or "")
            .strip()
            .lower()
            == "active"
        )
    )

    # =====================================================
    # LEAD CONVERSION
    # =====================================================

    lead_conversion = (
        calculate_percentage(
            active_customers,
            total_leads,
        )
    )

    # =====================================================
    # WEEKLY ANALYTICS
    # =====================================================

    today = date.today()

    weekly_map = {}

    for offset in range(6, -1, -1):
        current_date = (
            today
            - timedelta(
                days=offset
            )
        )

        weekly_map[current_date] = {
            "day":
                current_date.strftime(
                    "%a"
                ),

            "views": 0,

            "leads": 0,
        }

    # -----------------------------------------------------
    # ANALYTICS EVENTS
    # -----------------------------------------------------

    if card_ids:
        start_date = (
            datetime.combine(
                today
                - timedelta(days=6),
                datetime.min.time(),
            )
        )

        analytics_rows = (
            db.query(Analytics)
            .filter(
                Analytics.card_id.in_(
                    card_ids
                ),
                Analytics.created_at
                >= start_date,
            )
            .order_by(
                Analytics.created_at.asc()
            )
            .all()
        )
    else:
        analytics_rows = []

    for event in analytics_rows:
        if not event.created_at:
            continue

        event_date = (
            event.created_at.date()
        )

        if event_date not in weekly_map:
            continue

        event_type = (
            event.event_type or ""
        ).strip().lower()

        # Only real view-style analytics
        # count as profile views.
        if (
            "view" in event_type
            or event_type
            in {
                "profile_open",
                "card_open",
            }
        ):
            weekly_map[
                event_date
            ]["views"] += 1

    # -----------------------------------------------------
    # LEADS PER DAY
    # -----------------------------------------------------

    for lead in leads:
        if not lead.created_at:
            continue

        lead_date = (
            lead.created_at.date()
        )

        if lead_date in weekly_map:
            weekly_map[
                lead_date
            ]["leads"] += 1

    weekly_analytics = list(
        weekly_map.values()
    )

    # =====================================================
    # RECENT ACTIVITY
    # =====================================================

    recent_activity = []

    # -----------------------------------------------------
    # RECENT LEADS
    # -----------------------------------------------------

    for lead in leads[:5]:
        recent_activity.append(
            {
                "id":
                    f"lead-{lead.id}",

                "type":
                    "lead",

                "title":
                    "New lead captured",

                "description":
                    (
                        f"{lead.full_name} "
                        "submitted contact details."
                    ),

                "created_at":
                    (
                        lead.created_at.isoformat()
                        if lead.created_at
                        else None
                    ),
            }
        )

    # -----------------------------------------------------
    # RECENT APPOINTMENTS
    # -----------------------------------------------------

    for appointment in appointments[:5]:
        recent_activity.append(
            {
                "id":
                    f"appointment-{appointment.id}",

                "type":
                    "appointment",

                "title":
                    "Appointment created",

                "description":
                    (
                        f"Meeting with "
                        f"{appointment.full_name}"
                    ),

                "created_at":
                    (
                        appointment.created_at.isoformat()
                        if appointment.created_at
                        else None
                    ),
            }
        )

    # -----------------------------------------------------
    # RECENT ANALYTICS
    # -----------------------------------------------------

    for event in reversed(
        analytics_rows[-5:]
    ):
        recent_activity.append(
            {
                "id":
                    f"analytics-{event.id}",

                "type":
                    "analytics",

                "title":
                    "SmartTap interaction",

                "description":
                    (
                        event.event_type
                        or "Profile interaction"
                    ),

                "created_at":
                    (
                        event.created_at.isoformat()
                        if event.created_at
                        else None
                    ),
            }
        )

    recent_activity.sort(
        key=lambda item:
            item["created_at"] or "",
        reverse=True,
    )

    recent_activity = (
        recent_activity[:8]
    )

    # =====================================================
    # TOP CARDS
    # =====================================================

    sorted_cards = sorted(
        cards,
        key=lambda card:
            card.total_views or 0,
        reverse=True,
    )

    top_cards = []

    for card in sorted_cards[:5]:
        card_leads = [
            lead
            for lead in leads
            if lead.card_id == card.id
        ]

        card_views = (
            card.total_views or 0
        )

        card_taps = (
            card.total_taps or 0
        )

        card_shares = (
            card.total_shares or 0
        )

        conversion = (
            calculate_percentage(
                len(card_leads),
                card_views,
            )
        )

        top_cards.append(
            {
                "id":
                    card.id,

                "name":
                    card.card_name,

                "type":
                    card.theme
                    or "SmartTap Card",

                "views":
                    card_views,

                "taps":
                    card_taps,

                "shares":
                    card_shares,

                "leads":
                    len(card_leads),

                "conversion":
                    conversion,

                "initials":
                    get_initials(
                        card.card_name
                    ),
            }
        )

    # =====================================================
    # FINAL REAL DATA RESPONSE
    # =====================================================

    return {
        "success": True,

        "data": {
            "metrics": {
                "total_profile_views":
                    total_profile_views,

                "total_leads":
                    total_leads,

                "qualified_leads":
                    qualified_leads,

                "active_customers":
                    active_customers,

                "lead_conversion":
                    lead_conversion,

                "total_companies":
                    len(companies),

                "total_cards":
                    len(cards),

                "total_documents":
                    total_documents,

                "today_appointments":
                    today_appointments,

                "pending_followups":
                    pending_followups,
            },

            "weekly_analytics":
                weekly_analytics,

            "recent_activity":
                recent_activity,

            "top_cards":
                top_cards,

            "user": {
                "id":
                    current_user.id,

                "full_name":
                    current_user.full_name,

                "email":
                    current_user.email,

                "role":
                    current_user.role,
            },
        },
    }