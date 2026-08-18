from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.document import DocumentResponse

from app.api.crm.documents.service import (
    create_document,
    get_documents,
    get_document,
    get_customer_documents,
    delete_document,
)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


# ==========================================
# Upload Document
# ==========================================
@router.post("/", response_model=DocumentResponse)
def upload_document(
    customer_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    return create_document(
        db=db,
        customer_id=customer_id,
        file=file
    )


# ==========================================
# Get All Documents
# ==========================================
@router.get("/", response_model=list[DocumentResponse])
def get_all_documents(
    db: Session = Depends(get_db)
):
    return get_documents(db)


# ==========================================
# Get Document By ID
# ==========================================
@router.get("/{document_id}", response_model=DocumentResponse)
def get_document_by_id(
    document_id: int,
    db: Session = Depends(get_db)
):
    document = get_document(db, document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


# ==========================================
# Get Documents By Customer
# ==========================================
@router.get(
    "/customer/{customer_id}",
    response_model=list[DocumentResponse]
)
def get_documents_by_customer(
    customer_id: int,
    db: Session = Depends(get_db)
):
    return get_customer_documents(
        db,
        customer_id
    )


# ==========================================
# Delete Document
# ==========================================
@router.delete("/{document_id}")
def remove_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    deleted = delete_document(
        db,
        document_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return deleted