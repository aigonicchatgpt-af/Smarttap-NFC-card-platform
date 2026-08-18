from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.company import CompanyCreate, CompanyUpdate, CompanyResponse
from app.api.companies.service import (
    create_company,
    get_my_company,
    update_company,
    delete_company,
)

router = APIRouter(
    prefix="/companies",
    tags=["Companies"],
)


@router.post(
    "/",
    response_model=CompanyResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    data: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = create_company(db, data, current_user)

    if company == "COMPANY_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company already exists for this user",
        )

    if company == "EMAIL_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company email already exists",
        )

    return company


@router.get(
    "/me",
    response_model=CompanyResponse,
)
def my_company(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = get_my_company(db, current_user)

    if company is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found",
        )

    return company


@router.put(
    "/",
    response_model=CompanyResponse,
)
def update(
    data: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = update_company(db, current_user, data)

    if company is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found",
        )

    if company == "EMAIL_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company email already exists",
        )

    return company


@router.delete("/")
def delete(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_company(db, current_user)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found",
        )

    return {
        "success": True,
        "message": "Company deleted successfully",
    }
