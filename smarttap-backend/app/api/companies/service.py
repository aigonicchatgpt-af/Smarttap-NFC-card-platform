from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.company import Company
from app.schemas.company import CompanyCreate, CompanyUpdate


def create_company(db: Session, data: CompanyCreate, user):
    existing_company = (
        db.query(Company)
        .filter(Company.owner_id == user.id)
        .first()
    )

    if existing_company:
        return "COMPANY_EXISTS"

    normalized_email = data.email.strip().lower()

    email_exists = (
        db.query(Company)
        .filter(Company.email == normalized_email)
        .first()
    )

    if email_exists:
        return "EMAIL_EXISTS"

    company = Company(
        company_name=data.company_name.strip(),
        email=normalized_email,
        phone=data.phone.strip(),
        website=data.website.strip() if data.website else None,
        address=data.address.strip() if data.address else None,
        logo=data.logo,
        owner_id=user.id,
    )

    try:
        db.add(company)
        db.commit()
        db.refresh(company)
        return company
    except IntegrityError:
        db.rollback()
        return "EMAIL_EXISTS"
    except Exception:
        db.rollback()
        raise


def get_my_company(db: Session, user):
    return (
        db.query(Company)
        .filter(Company.owner_id == user.id)
        .first()
    )


def update_company(db: Session, user, data: CompanyUpdate):
    company = get_my_company(db, user)

    if company is None:
        return None

    update_data = data.model_dump(exclude_unset=True)

    if "email" in update_data and update_data["email"] is not None:
        normalized_email = str(update_data["email"]).strip().lower()
        duplicate = (
            db.query(Company)
            .filter(
                Company.email == normalized_email,
                Company.id != company.id,
            )
            .first()
        )
        if duplicate:
            return "EMAIL_EXISTS"
        update_data["email"] = normalized_email

    for key in ("company_name", "phone", "website", "address"):
        if key in update_data and isinstance(update_data[key], str):
            update_data[key] = update_data[key].strip() or None

    for key, value in update_data.items():
        setattr(company, key, value)

    try:
        db.commit()
        db.refresh(company)
        return company
    except IntegrityError:
        db.rollback()
        return "EMAIL_EXISTS"
    except Exception:
        db.rollback()
        raise


def delete_company(db: Session, user):
    company = get_my_company(db, user)

    if company is None:
        return False

    try:
        db.delete(company)
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise
