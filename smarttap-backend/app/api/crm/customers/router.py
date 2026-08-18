from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
)

from app.api.crm.customers.service import (
    create_customer,
    get_customers,
    get_customer,
    update_customer,
    delete_customer,
)

router = APIRouter(
    prefix="/customers",
    tags=["Customers"]
)


# ==========================================
# Create Customer
# ==========================================
@router.post("/", response_model=CustomerResponse)
def create(
    customer: CustomerCreate,
    db: Session = Depends(get_db)
):
    return create_customer(db, customer)


# ==========================================
# Get All Customers
# ==========================================
@router.get("/", response_model=list[CustomerResponse])
def get_all(
    db: Session = Depends(get_db)
):
    return get_customers(db)


# ==========================================
# Get Customer By ID
# ==========================================
@router.get("/{customer_id}", response_model=CustomerResponse)
def get_one(
    customer_id: int,
    db: Session = Depends(get_db)
):
    customer = get_customer(db, customer_id)

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer


# ==========================================
# Update Customer
# ==========================================
@router.put("/{customer_id}", response_model=CustomerResponse)
def update(
    customer_id: int,
    customer: CustomerUpdate,
    db: Session = Depends(get_db)
):
    updated = update_customer(
        db,
        customer_id,
        customer
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return updated


# ==========================================
# Delete Customer
# ==========================================
@router.delete("/{customer_id}")
def delete(
    customer_id: int,
    db: Session = Depends(get_db)
):
    deleted = delete_customer(
        db,
        customer_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return deleted