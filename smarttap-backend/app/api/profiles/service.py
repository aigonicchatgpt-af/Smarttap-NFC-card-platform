from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.models.company import Company
from app.schemas.profile import ProfileCreate, ProfileUpdate


def _owned_company(db: Session, company_id: int, user):
    return (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == user.id,
        )
        .first()
    )


def create_profile(db: Session, data: ProfileCreate, user):
    existing_profile = (
        db.query(Profile)
        .filter(Profile.user_id == user.id)
        .first()
    )

    if existing_profile:
        return "PROFILE_EXISTS"

    if _owned_company(db, data.company_id, user) is None:
        return "COMPANY_NOT_FOUND"

    slug_exists = (
        db.query(Profile)
        .filter(Profile.slug == data.slug)
        .first()
    )

    if slug_exists:
        return "SLUG_EXISTS"

    profile = Profile(
        user_id=user.id,
        company_id=data.company_id,
        full_name=data.full_name.strip(),
        designation=data.designation.strip() if data.designation else None,
        department=data.department.strip() if data.department else None,
        bio=data.bio.strip() if data.bio else None,
        phone=data.phone.strip() if data.phone else None,
        email=str(data.email).strip().lower() if data.email else None,
        website=data.website.strip() if data.website else None,
        address=data.address.strip() if data.address else None,
        profile_image=data.profile_image,
        cover_image=data.cover_image,
        slug=data.slug.strip().lower(),
        qr_code=data.qr_code,
        nfc_uid=data.nfc_uid,
        whatsapp=data.whatsapp,
        linkedin=data.linkedin,
        github=data.github,
        instagram=data.instagram,
        facebook=data.facebook,
        twitter=data.twitter,
        youtube=data.youtube,
        map_url=data.map_url,
    )

    try:
        db.add(profile)
        db.commit()
        db.refresh(profile)
        return profile
    except IntegrityError:
        db.rollback()
        return "SLUG_EXISTS"
    except Exception:
        db.rollback()
        raise


def get_my_profile(db: Session, user):
    return (
        db.query(Profile)
        .filter(Profile.user_id == user.id)
        .first()
    )


def get_profile_by_slug(db: Session, slug: str):
    return (
        db.query(Profile)
        .filter(Profile.slug == slug)
        .first()
    )


def update_profile(db: Session, user, data: ProfileUpdate):
    profile = get_my_profile(db, user)

    if profile is None:
        return None

    update_data = data.model_dump(exclude_unset=True)

    if "company_id" in update_data and update_data["company_id"] is not None:
        if _owned_company(db, update_data["company_id"], user) is None:
            return "COMPANY_NOT_FOUND"

    if "slug" in update_data and update_data["slug"]:
        normalized_slug = update_data["slug"].strip().lower()
        existing_slug = (
            db.query(Profile)
            .filter(
                Profile.slug == normalized_slug,
                Profile.id != profile.id,
            )
            .first()
        )
        if existing_slug:
            return "SLUG_EXISTS"
        update_data["slug"] = normalized_slug

    if "email" in update_data and update_data["email"] is not None:
        update_data["email"] = str(update_data["email"]).strip().lower()

    for key, value in update_data.items():
        if isinstance(value, str) and key not in {"profile_image", "cover_image"}:
            value = value.strip() or None
        setattr(profile, key, value)

    try:
        db.commit()
        db.refresh(profile)
        return profile
    except IntegrityError:
        db.rollback()
        return "SLUG_EXISTS"
    except Exception:
        db.rollback()
        raise


def delete_profile(db: Session, user):
    profile = get_my_profile(db, user)

    if profile is None:
        return False

    try:
        db.delete(profile)
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise
