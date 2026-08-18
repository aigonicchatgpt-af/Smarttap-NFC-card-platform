from sqlalchemy.orm import Session

from app.models.card import Card
from app.models.company import Company
from app.models.profile import Profile
from app.models.qr import QRCode
from app.models.analytics import Analytics

from app.schemas.card import CardCreate, CardUpdate
from app.api.smarttap.utils import generate_qr


def create_card(db: Session, data: CardCreate, current_user):
    company = (
        db.query(Company)
        .filter(
            Company.id == data.company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )
    if company is None:
        return "COMPANY_NOT_FOUND"

    profile = (
        db.query(Profile)
        .filter(
            Profile.id == data.profile_id,
            Profile.user_id == current_user.id,
            Profile.company_id == data.company_id,
        )
        .first()
    )
    if profile is None:
        return "PROFILE_NOT_FOUND"

    slug_exists = db.query(Card).filter(Card.slug == data.slug).first()
    if slug_exists:
        return "SLUG_EXISTS"

    card = Card(
        user_id=current_user.id,
        company_id=data.company_id,
        profile_id=data.profile_id,
        card_name=data.card_name,
        slug=data.slug,
        theme=data.theme,
        primary_color=data.primary_color,
        secondary_color=data.secondary_color,
        is_public=data.is_public,
    )

    db.add(card)
    db.flush()

    qr_image, qr_url = generate_qr(card.slug)

    qr = QRCode(
        card_id=card.id,
        qr_image=qr_image,
        qr_url=qr_url,
    )

    db.add(qr)
    db.commit()
    db.refresh(card)

    return card


def get_my_card(db: Session, current_user):
    return (
        db.query(Card)
        .filter(Card.user_id == current_user.id)
        .order_by(Card.created_at.desc())
        .first()
    )


def get_my_cards(db: Session, current_user):
    return (
        db.query(Card)
        .filter(Card.user_id == current_user.id)
        .order_by(Card.created_at.desc())
        .all()
    )


def get_my_card_by_id(db: Session, card_id: int, current_user):
    return (
        db.query(Card)
        .filter(
            Card.id == card_id,
            Card.user_id == current_user.id,
        )
        .first()
    )


def get_public_card(db: Session, slug: str):
    return (
        db.query(Card)
        .filter(
            Card.slug == slug,
            Card.is_public.is_(True),
            Card.is_active.is_(True),
        )
        .first()
    )


def _apply_card_update(db: Session, card: Card, data: CardUpdate):
    update_data = data.model_dump(exclude_unset=True)

    if "slug" in update_data:
        slug_exists = (
            db.query(Card)
            .filter(
                Card.slug == update_data["slug"],
                Card.id != card.id,
            )
            .first()
        )
        if slug_exists:
            return "SLUG_EXISTS"

    for key, value in update_data.items():
        setattr(card, key, value)

    db.commit()
    db.refresh(card)
    return card


def update_card(db: Session, data: CardUpdate, current_user):
    card = get_my_card(db, current_user)
    if card is None:
        return None
    return _apply_card_update(db, card, data)


def update_card_by_id(
    db: Session,
    card_id: int,
    data: CardUpdate,
    current_user,
):
    card = get_my_card_by_id(db, card_id, current_user)
    if card is None:
        return None
    return _apply_card_update(db, card, data)


def delete_card(db: Session, current_user):
    card = get_my_card(db, current_user)
    if card is None:
        return False

    card.is_active = False
    db.commit()
    db.refresh(card)
    return True


def delete_card_by_id(db: Session, card_id: int, current_user):
    card = get_my_card_by_id(db, card_id, current_user)
    if card is None:
        return False

    card.is_active = False
    db.commit()
    db.refresh(card)
    return True


def toggle_card_status(db: Session, current_user):
    card = get_my_card(db, current_user)
    if card is None:
        return None

    card.is_active = not card.is_active
    db.commit()
    db.refresh(card)
    return card


def toggle_card_status_by_id(
    db: Session,
    card_id: int,
    current_user,
):
    card = get_my_card_by_id(db, card_id, current_user)
    if card is None:
        return None

    card.is_active = not card.is_active
    db.commit()
    db.refresh(card)
    return card


def get_public_card_details(
    db: Session,
    slug: str
):
    card = db.query(Card).filter(
        Card.slug == slug,
        Card.is_public.is_(True),
        Card.is_active.is_(True)
    ).first()

    if card is None:
        return None

    profile = db.query(Profile).filter(
        Profile.id == card.profile_id
    ).first()

    company = db.query(Company).filter(
        Company.id == card.company_id
    ).first()

    qr = db.query(QRCode).filter(
        QRCode.card_id == card.id
    ).first()

    card.total_views = (card.total_views or 0) + 1

    analytics = Analytics(
        card_id=card.id,
        event_type="VIEW",
        visitor_ip=None,
        device=None,
        browser=None,
        os=None,
        country=None,
        city=None,
    )

    db.add(analytics)
    db.commit()
    db.refresh(card)

    return {
        "card_id": card.id,
        "card_name": card.card_name,
        "slug": card.slug,
        "theme": card.theme,

        "primary_color": card.primary_color,
        "secondary_color": card.secondary_color,

        "total_views": card.total_views,
        "total_taps": card.total_taps or 0,
        "total_shares": card.total_shares or 0,

        "full_name": profile.full_name if profile else None,
        "designation": profile.designation if profile else None,
        "department": profile.department if profile else None,
        "phone": profile.phone if profile else None,
        "email": profile.email if profile else None,
        "website": profile.website if profile else None,
        "bio": profile.bio if profile else None,
        "address": profile.address if profile else None,
        "profile_image": profile.profile_image if profile else None,
        "cover_image": profile.cover_image if profile else None,

        "whatsapp": profile.whatsapp if profile else None,
        "linkedin": profile.linkedin if profile else None,
        "github": profile.github if profile else None,
        "instagram": profile.instagram if profile else None,
        "facebook": profile.facebook if profile else None,
        "twitter": profile.twitter if profile else None,
        "youtube": profile.youtube if profile else None,
        "map_url": profile.map_url if profile else None,

        "company_name": company.company_name if company else None,
        "company_logo": company.logo if company else None,
        "company_email": company.email if company else None,
        "company_phone": company.phone if company else None,
        "company_website": company.website if company else None,
        "company_address": company.address if company else None,

        "qr_image": qr.qr_image if qr else None,
        "qr_url": qr.qr_url if qr else None,
    }