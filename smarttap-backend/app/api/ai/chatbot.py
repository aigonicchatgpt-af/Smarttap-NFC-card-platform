from datetime import date, datetime

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.card import Card
from app.models.company import Company
from app.models.lead import Lead
from app.models.customer import Customer
from app.models.appointment import Appointment
from app.models.follow_up import FollowUp


router = APIRouter()


# =========================================================
# REQUEST / RESPONSE
# =========================================================

class AiChatRequest(BaseModel):
    message: str


class AiChatResponse(BaseModel):
    success: bool
    answer: str
    intent: str
    timestamp: datetime


# =========================================================
# USER OWNED COMPANY IDS
# =========================================================

def get_user_company_ids(
    db: Session,
    current_user: User,
) -> list[int]:
    rows = (
        db.query(Company.id)
        .filter(
            Company.owner_id == current_user.id
        )
        .all()
    )

    return [
        row[0]
        for row in rows
    ]


# =========================================================
# USER OWNED CARD IDS
# =========================================================

def get_user_card_ids(
    db: Session,
    current_user: User,
) -> list[int]:
    rows = (
        db.query(Card.id)
        .filter(
            Card.user_id == current_user.id
        )
        .all()
    )

    return [
        row[0]
        for row in rows
    ]


# =========================================================
# DASHBOARD SUMMARY
# =========================================================

def build_dashboard_summary(
    db: Session,
    current_user: User,
) -> dict:
    company_ids = get_user_company_ids(
        db,
        current_user,
    )

    card_ids = get_user_card_ids(
        db,
        current_user,
    )

    cards = (
        db.query(Card)
        .filter(
            Card.user_id == current_user.id
        )
        .all()
    )

    leads = []

    if card_ids:
        leads = (
            db.query(Lead)
            .filter(
                Lead.card_id.in_(card_ids)
            )
            .all()
        )

    customers = []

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

    appointments = []

    if card_ids:
        appointments = (
            db.query(Appointment)
            .filter(
                Appointment.card_id.in_(
                    card_ids
                )
            )
            .all()
        )

    customer_ids = [
        customer.id
        for customer in customers
    ]

    followups = []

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

    today = date.today()

    pending_followups = [
        item
        for item in followups
        if (
            item.status or ""
        ).lower() == "pending"
    ]

    overdue_followups = [
        item
        for item in pending_followups
        if item.followup_date < today
    ]

    today_followups = [
        item
        for item in pending_followups
        if item.followup_date == today
    ]

    today_appointments = [
        item
        for item in appointments
        if item.meeting_date == today
    ]

    new_leads = [
        item
        for item in leads
        if (
            item.status or ""
        ).lower() == "new"
    ]

    qualified_leads = [
        item
        for item in leads
        if (
            item.status or ""
        ).lower() == "qualified"
    ]

    converted_leads = [
        item
        for item in leads
        if (
            item.status or ""
        ).lower() == "converted"
    ]

    active_customers = [
        item
        for item in customers
        if (
            item.status or ""
        ).lower() == "active"
    ]

    return {
        "cards": cards,
        "leads": leads,
        "customers": customers,
        "appointments": appointments,
        "followups": followups,

        "total_cards": len(cards),
        "total_leads": len(leads),
        "new_leads": len(new_leads),
        "qualified_leads": len(
            qualified_leads
        ),
        "converted_leads": len(
            converted_leads
        ),

        "total_customers": len(
            customers
        ),
        "active_customers": len(
            active_customers
        ),

        "total_appointments": len(
            appointments
        ),
        "today_appointments": len(
            today_appointments
        ),

        "total_followups": len(
            followups
        ),
        "pending_followups": len(
            pending_followups
        ),
        "today_followups": len(
            today_followups
        ),
        "overdue_followups": len(
            overdue_followups
        ),

        "today_followup_rows":
            today_followups,

        "overdue_followup_rows":
            overdue_followups,

        "today_appointment_rows":
            today_appointments,
    }


# =========================================================
# INTENT DETECTION
# =========================================================

def detect_intent(
    message: str,
) -> str:
    text = message.lower().strip()

    if any(
        word in text
        for word in [
            "today",
            "today focus",
            "focus today",
            "what should i do",
            "priority today",
        ]
    ):
        return "TODAY_BRIEF"

    if any(
        word in text
        for word in [
            "follow up",
            "follow-up",
            "followup",
        ]
    ):
        return "FOLLOWUPS"

    if any(
        word in text
        for word in [
            "appointment",
            "meeting",
        ]
    ):
        return "APPOINTMENTS"

    if any(
        word in text
        for word in [
            "lead",
            "leads",
        ]
    ):
        return "LEADS"

    if any(
        word in text
        for word in [
            "customer",
            "customers",
        ]
    ):
        return "CUSTOMERS"

    if any(
        word in text
        for word in [
            "card",
            "cards",
            "smarttap",
        ]
    ):
        return "CARDS"

    if any(
        word in text
        for word in [
            "summary",
            "overview",
            "dashboard",
            "business",
        ]
    ):
        return "SUMMARY"

    return "GENERAL"


# =========================================================
# TODAY BRIEF
# =========================================================

def answer_today_brief(
    summary: dict,
) -> str:
    return (
        "Today you have "
        f"{summary['today_appointments']} appointment(s), "
        f"{summary['today_followups']} follow-up(s) due today, "
        f"and {summary['overdue_followups']} overdue follow-up(s). "
        f"You also have {summary['new_leads']} new lead(s). "
        "Start with overdue follow-ups, then today's appointments, "
        "and finally contact new leads."
    )


# =========================================================
# LEADS
# =========================================================

def answer_leads(
    summary: dict,
) -> str:
    return (
        f"You currently have {summary['total_leads']} lead(s). "
        f"{summary['new_leads']} are new, "
        f"{summary['qualified_leads']} are qualified, "
        f"and {summary['converted_leads']} are converted. "
        "Qualified and new leads should be prioritised for the next contact."
    )


# =========================================================
# CUSTOMERS
# =========================================================

def answer_customers(
    summary: dict,
) -> str:
    return (
        f"You have {summary['total_customers']} customer(s), "
        f"with {summary['active_customers']} currently active. "
        "Review customers with pending or overdue follow-ups first."
    )


# =========================================================
# APPOINTMENTS
# =========================================================

def answer_appointments(
    summary: dict,
) -> str:
    rows = summary[
        "today_appointment_rows"
    ]

    if not rows:
        return (
            "You have no appointments scheduled for today."
        )

    names = [
        item.full_name
        for item in rows[:5]
    ]

    return (
        f"You have {len(rows)} appointment(s) today: "
        + ", ".join(names)
        + "."
    )


# =========================================================
# FOLLOWUPS
# =========================================================

def answer_followups(
    summary: dict,
) -> str:
    overdue = summary[
        "overdue_followup_rows"
    ]

    if overdue:
        return (
            f"You have {summary['pending_followups']} pending follow-up(s), "
            f"including {len(overdue)} overdue. "
            "Handle overdue follow-ups first before scheduling new ones."
        )

    return (
        f"You have {summary['pending_followups']} pending follow-up(s) "
        "and none are overdue."
    )


# =========================================================
# CARDS
# =========================================================

def answer_cards(
    summary: dict,
) -> str:
    cards = summary["cards"]

    if not cards:
        return (
            "You do not have any SmartTap cards yet."
        )

    active = [
        card
        for card in cards
        if card.is_active
    ]

    public = [
        card
        for card in cards
        if card.is_public
    ]

    return (
        f"You have {len(cards)} SmartTap card(s). "
        f"{len(active)} are active and "
        f"{len(public)} are public."
    )


# =========================================================
# SUMMARY
# =========================================================

def answer_summary(
    summary: dict,
) -> str:
    return (
        "SmartTap business overview: "
        f"{summary['total_cards']} card(s), "
        f"{summary['total_leads']} lead(s), "
        f"{summary['total_customers']} customer(s), "
        f"{summary['total_appointments']} appointment(s), "
        f"and {summary['total_followups']} follow-up(s). "
        f"There are currently {summary['overdue_followups']} overdue follow-up(s)."
    )


# =========================================================
# GENERAL
# =========================================================

def answer_general(
    summary: dict,
) -> str:
    return (
        "I am AiGO, your SmartTap AI Copilot. "
        "You can ask me about leads, customers, appointments, "
        "follow-ups, SmartTap cards, or what you should focus on today."
    )


# =========================================================
# MAIN CHAT ENDPOINT
# =========================================================

@router.post(
    "/chat",
    response_model=AiChatResponse,
)
def chat(
    request: AiChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    message = request.message.strip()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty",
        )

    summary = build_dashboard_summary(
        db,
        current_user,
    )

    intent = detect_intent(
        message
    )

    if intent == "TODAY_BRIEF":
        answer = answer_today_brief(
            summary
        )

    elif intent == "LEADS":
        answer = answer_leads(
            summary
        )

    elif intent == "CUSTOMERS":
        answer = answer_customers(
            summary
        )

    elif intent == "APPOINTMENTS":
        answer = answer_appointments(
            summary
        )

    elif intent == "FOLLOWUPS":
        answer = answer_followups(
            summary
        )

    elif intent == "CARDS":
        answer = answer_cards(
            summary
        )

    elif intent == "SUMMARY":
        answer = answer_summary(
            summary
        )

    else:
        answer = answer_general(
            summary
        )

    return AiChatResponse(
        success=True,
        answer=answer,
        intent=intent,
        timestamp=datetime.now(),
    )