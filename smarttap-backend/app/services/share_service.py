from app.models.card import Card
from app.models.profile import Profile
from app.models.company import Company

BASE_URL = "http://127.0.0.1:8000"


def get_card(db, slug):

    card = db.query(Card).filter(
        Card.slug == slug,
        Card.is_public == True,
        Card.is_active == True
    ).first()

    if not card:
        return None

    profile = db.query(Profile).filter(
        Profile.id == card.profile_id
    ).first()

    company = db.query(Company).filter(
        Company.id == card.company_id
    ).first()

    return {
        "card": card,
        "profile": profile,
        "company": company
    }


def copy_link(slug):
    return {
        "url": f"{BASE_URL}/smarttap/public/{slug}"
    }


def whatsapp_link(slug):
    return {
        "url": f"https://wa.me/?text={BASE_URL}/smarttap/public/{slug}"
    }


def email_link(slug):
    return {
        "url": f"mailto:?subject=My Digital Business Card&body={BASE_URL}/smarttap/public/{slug}"
    }


def sms_link(slug):
    return {
        "url": f"sms:?body={BASE_URL}/smarttap/public/{slug}"
    }


def generate_vcard(profile, company):

    return f"""BEGIN:VCARD
VERSION:3.0
FN:{profile.full_name}
ORG:{company.company_name}
TITLE:{profile.designation}
TEL:{profile.phone}
EMAIL:{profile.email}
URL:{profile.website}
END:VCARD"""