from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.search import SearchResponse

from app.api.crm.search.service import search_customers


router = APIRouter(
    prefix="/search",
    tags=["Search"]
)


@router.get(
    "/customers",
    response_model=list[SearchResponse]
)
def customer_search(
    query: str,
    db: Session = Depends(get_db)
):
    return search_customers(
        db,
        query
    )