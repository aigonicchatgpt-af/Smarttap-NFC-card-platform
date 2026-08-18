from datetime import date

from fastapi import APIRouter, Depends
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
# RESPONSE
# =========================================================

class SuggestionItem(BaseModel):
    title: str
    message: str
    priority: str
    category: str


class SuggestionsResponse(BaseModel):
    success: bool
    total: int
    suggestions: list[SuggestionItem]


# =========================================================
# AI BUSINESS SUGGESTIONS
# =========================================================

@router.get(
    "/suggestions",
    response_model=SuggestionsResponse,
)
def get_ai_suggestions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    suggestions: list[SuggestionItem] = []

    today = date.today()

    # =====================================================
    # USER CARDS
    # =====================================================

    cards = (
        db.query(Card)
        .filter(
            Card.user_id == current_user.id
        )
        .all()
    )

    card_ids = [
        card.id
        for card in cards
    ]

    # =====================================================
    # COMPANIES
    # =====================================================

    companies = (
        db.query(Company)
        .filter(
            Company.owner_id == current_user.id
        )
        .all()
    )

    company_ids = [
        company.id
        for company in companies
    ]

    # =====================================================
    # LEADS
    # =====================================================

    leads = []

    if card_ids:
        leads = (
            db.query(Lead)
            .filter(
                Lead.card_id.in_(card_ids)
            )
            .all()
        )

    new_leads = [
        lead
        for lead in leads
        if (lead.status or "").lower() == "new"
    ]

    if new_leads:
        suggestions.append(
            SuggestionItem(
                title="Contact New Leads",
                message=(
                    f"You have {len(new_leads)} new "
                    "lead(s). Contact them early to "
                    "improve conversion opportunities."
                ),
                priority="High",
                category="Lead",
            )
        )

    # =====================================================
    # CUSTOMERS
    # =====================================================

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

    customer_ids = [
        customer.id
        for customer in customers
    ]

    # =====================================================
    # FOLLOW UPS
    # =====================================================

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

    overdue_followups = [
        followup
        for followup in followups
        if (
            (followup.status or "").lower()
            == "pending"
            and followup.followup_date < today
        )
    ]

    today_followups = [
        followup
        for followup in followups
        if (
            (followup.status or "").lower()
            == "pending"
            and followup.followup_date == today
        )
    ]

    if overdue_followups:
        suggestions.append(
            SuggestionItem(
                title="Overdue Follow-ups",
                message=(
                    f"{len(overdue_followups)} follow-up(s) "
                    "are overdue. Handle these first."
                ),
                priority="Critical",
                category="FollowUp",
            )
        )

    if today_followups:
        suggestions.append(
            SuggestionItem(
                title="Today's Follow-ups",
                message=(
                    f"You have {len(today_followups)} "
                    "follow-up(s) scheduled for today."
                ),
                priority="High",
                category="FollowUp",
            )
        )

    # =====================================================
    # APPOINTMENTS
    # =====================================================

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

    today_appointments = [
        appointment
        for appointment in appointments
        if appointment.meeting_date == today
    ]

    if today_appointments:
        suggestions.append(
            SuggestionItem(
                title="Today's Appointments",
                message=(
                    f"You have {len(today_appointments)} "
                    "appointment(s) today. Review the "
                    "customer details before each meeting."
                ),
                priority="High",
                category="Appointment",
            )
        )

    # =====================================================
    # CARD CHECK
    # =====================================================

    inactive_cards = [
        card
        for card in cards
        if not card.is_active
    ]

    if inactive_cards:
        suggestions.append(
            SuggestionItem(
                title="Inactive SmartTap Cards",
                message=(
                    f"{len(inactive_cards)} SmartTap "
                    "card(s) are inactive. Review them "
                    "if they should be available publicly."
                ),
                priority="Medium",
                category="SmartTap",
            )
        )

    # =====================================================
    # EVERYTHING GOOD
    # =====================================================

    if not suggestions:
        suggestions.append(
            SuggestionItem(
                title="You're Up to Date",
                message=(
                    "No urgent SmartTap CRM actions "
                    "were detected today."
                ),
                priority="Low",
                category="General",
            )
        )

    return SuggestionsResponse(
        success=True,
        total=len(suggestions),
        suggestions=suggestions,
    )