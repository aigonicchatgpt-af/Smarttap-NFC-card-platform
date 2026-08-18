from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.analytics import Analytics
from app.models.card import Card
from app.schemas.analytics import AnalyticsCreate


# ==========================================================
# TRACK ANALYTICS EVENT
# ==========================================================

def track_event(
    db: Session,
    data: AnalyticsCreate
):
    card = (
        db.query(Card)
        .filter(Card.id == data.card_id)
        .first()
    )

    if card is None:
        return None

    analytics = Analytics(
        card_id=data.card_id,
        event_type=data.event_type,
        visitor_ip=data.visitor_ip,
        device=data.device,
        browser=data.browser,
        os=data.os,
        country=data.country,
        city=data.city,
    )

    db.add(analytics)
    db.commit()
    db.refresh(analytics)

    return analytics


# ==========================================================
# GET CARD ANALYTICS
# ==========================================================

def get_card_analytics(
    db: Session,
    card_id: int,
    current_user,
    skip: int = 0,
    limit: int = 50
):
    card = (
        db.query(Card)
        .filter(
            Card.id == card_id,
            Card.user_id == current_user.id
        )
        .first()
    )

    if card is None:
        return None

    return (
        db.query(Analytics)
        .filter(
            Analytics.card_id == card_id
        )
        .order_by(
            Analytics.created_at.desc()
        )
        .offset(skip)
        .limit(limit)
        .all()
    )


# ==========================================================
# DASHBOARD SUMMARY
# ==========================================================

def get_dashboard_stats(
    db: Session,
    current_user
):
    # ------------------------------------------------------
    # Current user's cards
    # ------------------------------------------------------

    user_cards = (
        db.query(Card)
        .filter(
            Card.user_id == current_user.id
        )
        .all()
    )

    card_ids = [
        card.id
        for card in user_cards
    ]

    # No cards
    if not card_ids:
        return {
            "total_views": 0,
            "today_views": 0,
            "monthly_views": 0,

            "total_qr_scans": 0,
            "total_nfc_taps": 0,

            "total_phone_clicks": 0,
            "total_email_clicks": 0,
            "total_whatsapp_clicks": 0,
            "total_website_clicks": 0,

            "top_cards": [],
        }

    # ------------------------------------------------------
    # Helper
    # ------------------------------------------------------

    def count_event(event_type: str):
        return (
            db.query(
                func.count(Analytics.id)
            )
            .filter(
                Analytics.card_id.in_(
                    card_ids
                ),
                Analytics.event_type ==
                event_type
            )
            .scalar()
            or 0
        )

    # ------------------------------------------------------
    # Event totals
    # ------------------------------------------------------

    total_views = count_event(
        "VIEW"
    )

    total_qr = count_event(
        "QR_SCAN"
    )

    total_nfc = count_event(
        "NFC_TAP"
    )

    total_phone = count_event(
        "PHONE_CLICK"
    )

    total_email = count_event(
        "EMAIL_CLICK"
    )

    total_whatsapp = count_event(
        "WHATSAPP_CLICK"
    )

    total_website = count_event(
        "WEBSITE_CLICK"
    )

    # ------------------------------------------------------
    # Today views
    # ------------------------------------------------------

    today = date.today()

    today_views = (
        db.query(
            func.count(Analytics.id)
        )
        .filter(
            Analytics.card_id.in_(
                card_ids
            ),
            Analytics.event_type ==
            "VIEW",
            func.date(
                Analytics.created_at
            ) == today
        )
        .scalar()
        or 0
    )

    # ------------------------------------------------------
    # Monthly views
    # ------------------------------------------------------

    monthly_views = (
        db.query(
            func.count(Analytics.id)
        )
        .filter(
            Analytics.card_id.in_(
                card_ids
            ),
            Analytics.event_type ==
            "VIEW",

            func.extract(
                "month",
                Analytics.created_at
            ) == today.month,

            func.extract(
                "year",
                Analytics.created_at
            ) == today.year,
        )
        .scalar()
        or 0
    )

    # ------------------------------------------------------
    # TOP CARDS
    #
    # Important:
    # Return cards even when analytics count = 0
    # ------------------------------------------------------

    top_cards = []

    for card in user_cards:

        views = (
            db.query(
                func.count(Analytics.id)
            )
            .filter(
                Analytics.card_id ==
                card.id,

                Analytics.event_type ==
                "VIEW"
            )
            .scalar()
            or 0
        )

        interactions = (
            db.query(
                func.count(Analytics.id)
            )
            .filter(
                Analytics.card_id ==
                card.id,

                Analytics.event_type !=
                "VIEW"
            )
            .scalar()
            or 0
        )

        top_cards.append({
            "card_id": card.id,
            "card_name":
                card.card_name,
            "views": views,
            "interactions":
                interactions,
        })

    # Highest performance first

    top_cards.sort(
        key=lambda card:
            card["views"] +
            card["interactions"],
        reverse=True
    )

    top_cards = top_cards[:5]

    # ------------------------------------------------------
    # RESPONSE
    # ------------------------------------------------------

    return {
        "total_views":
            total_views,

        "today_views":
            today_views,

        "monthly_views":
            monthly_views,

        "total_qr_scans":
            total_qr,

        "total_nfc_taps":
            total_nfc,

        "total_phone_clicks":
            total_phone,

        "total_email_clicks":
            total_email,

        "total_whatsapp_clicks":
            total_whatsapp,

        "total_website_clicks":
            total_website,

        "top_cards":
            top_cards,
    }


# ==========================================================
# DEVICE ANALYTICS
# ==========================================================

def get_device_analytics(
    db: Session,
    current_user
):
    return (
        db.query(
            Analytics.device,
            func.count(
                Analytics.id
            ).label("count")
        )
        .join(
            Card,
            Card.id ==
            Analytics.card_id
        )
        .filter(
            Card.user_id ==
            current_user.id
        )
        .group_by(
            Analytics.device
        )
        .all()
    )


# ==========================================================
# BROWSER ANALYTICS
# ==========================================================

def get_browser_analytics(
    db: Session,
    current_user
):
    return (
        db.query(
            Analytics.browser,
            func.count(
                Analytics.id
            ).label("count")
        )
        .join(
            Card,
            Card.id ==
            Analytics.card_id
        )
        .filter(
            Card.user_id ==
            current_user.id
        )
        .group_by(
            Analytics.browser
        )
        .all()
    )


# ==========================================================
# COUNTRY ANALYTICS
# ==========================================================

def get_country_analytics(
    db: Session,
    current_user
):
    return (
        db.query(
            Analytics.country,
            func.count(
                Analytics.id
            ).label("count")
        )
        .join(
            Card,
            Card.id ==
            Analytics.card_id
        )
        .filter(
            Card.user_id ==
            current_user.id
        )
        .group_by(
            Analytics.country
        )
        .all()
    )