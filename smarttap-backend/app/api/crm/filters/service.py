from sqlalchemy.orm import Session
from app.models.customer import Customer


def filter_customers(
    db: Session,
    company: str = None,
    status: str = None,
    customer_type: str = None,
    source: str = None,
):

    query = db.query(Customer)

    if company:
        query = query.filter(Customer.company.ilike(f"%{company}%"))

    if status:
        query = query.filter(Customer.status == status)

    if customer_type:
        query = query.filter(Customer.customer_type == customer_type)

    if source:
        query = query.filter(Customer.source == source)

    return query.all()