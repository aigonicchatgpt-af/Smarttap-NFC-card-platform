from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter()


# =========================================================
# RESPONSE MODELS
# =========================================================

class FAQItem(BaseModel):
    question: str
    answer: str


class FAQResponse(BaseModel):
    success: bool
    total: int
    faqs: list[FAQItem]


# =========================================================
# FAQ DATA
# =========================================================

FAQS = [
    FAQItem(
        question="What is SmartTap?",
        answer=(
            "SmartTap is a digital business card and CRM platform "
            "that helps you share professional profiles using NFC "
            "and QR codes while managing leads, customers, "
            "appointments, follow-ups, analytics and reports."
        ),
    ),

    FAQItem(
        question="How does NFC work in SmartTap?",
        answer=(
            "An NFC tag can be linked to a SmartTap card. "
            "When someone taps the NFC tag with a supported phone, "
            "the linked public SmartTap profile can be opened."
        ),
    ),

    FAQItem(
        question="How does the QR code work?",
        answer=(
            "Each SmartTap card can have a QR code that points to "
            "its public profile URL. Scanning the QR code opens the "
            "digital profile in the browser."
        ),
    ),

    FAQItem(
        question="Can I manage leads in SmartTap?",
        answer=(
            "Yes. SmartTap supports lead creation, viewing, updating "
            "and lead status tracking such as New, Contacted, "
            "Qualified and Converted."
        ),
    ),

    FAQItem(
        question="Can I manage customers?",
        answer=(
            "Yes. Customers can be stored with contact details, "
            "company information, status, customer type, source "
            "and notes."
        ),
    ),

    FAQItem(
        question="Can I schedule appointments?",
        answer=(
            "Yes. SmartTap supports appointments with customer "
            "details, date, time, purpose and appointment status."
        ),
    ),

    FAQItem(
        question="What are follow-ups?",
        answer=(
            "Follow-ups help you schedule the next customer action. "
            "You can assign a date, time, priority, status, assignee "
            "and remarks."
        ),
    ),

    FAQItem(
        question="What analytics are available?",
        answer=(
            "SmartTap can track card views, QR scans, NFC taps and "
            "other engagement events depending on the configured "
            "analytics events."
        ),
    ),

    FAQItem(
        question="What is AiGO?",
        answer=(
            "AiGO is the SmartTap AI Copilot designed to help with "
            "business summaries, leads, customers, appointments, "
            "follow-ups and SmartTap activity."
        ),
    ),

    FAQItem(
        question="Can AiGO tell me what to focus on today?",
        answer=(
            "Yes. AiGO can use SmartTap CRM data to highlight "
            "today's appointments, due follow-ups, overdue follow-ups "
            "and new leads."
        ),
    ),
]


# =========================================================
# GET FAQ LIST
# =========================================================

@router.get(
    "/faq",
    response_model=FAQResponse,
)
def get_faqs():
    return FAQResponse(
        success=True,
        total=len(FAQS),
        faqs=FAQS,
    )