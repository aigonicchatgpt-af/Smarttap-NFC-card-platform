from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.customer import Customer


def search_customers(
    db: Session,
    query: str
):
    return (
        db.query(Customer)
        .filter(
            or_(
                Customer.full_name.ilike(f"%{query}%"),
                Customer.email.ilike(f"%{query}%"),
                Customer.phone.ilike(f"%{query}%"),
                Customer.company.ilike(f"%{query}%")
            )
        )
        .all()
    )