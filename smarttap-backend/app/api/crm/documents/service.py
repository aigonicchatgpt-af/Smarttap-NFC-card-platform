import os
import shutil
from uuid import uuid4

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.models.document import Document

from app.services.activity_logger import log_activity
from app.services.notification_service import send_notification


UPLOAD_DIR = "app/uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


# ==========================================
# Upload Document
# ==========================================
def create_document(
    db: Session,
    customer_id: int,
    file: UploadFile
):

    # Generate unique filename
    extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid4().hex}{extension}"

    file_path = os.path.join(
        UPLOAD_DIR,
        unique_filename
    )

    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    document = Document(
        customer_id=customer_id,
        file_name=file.filename,
        file_path=file_path,
        file_type=file.content_type
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    # ==========================================
    # Activity Log
    # ==========================================
    log_activity(
        db=db,
        module="Document",
        action="Upload",
        description=f"Document '{document.file_name}' uploaded",
    )

    # ==========================================
    # Notification
    # ==========================================
    send_notification(
        db=db,
        user_id=1,      # Replace with logged-in user later
        title="Document Uploaded",
        message=f"'{document.file_name}' uploaded successfully.",
        notification_type="Document",
    )

    return document


# ==========================================
# Get All Documents
# ==========================================
def get_documents(db: Session):

    return (
        db.query(Document)
        .order_by(Document.uploaded_at.desc())
        .all()
    )


# ==========================================
# Get Single Document
# ==========================================
def get_document(
    db: Session,
    document_id: int
):

    return (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )


# ==========================================
# Get Customer Documents
# ==========================================
def get_customer_documents(
    db: Session,
    customer_id: int
):

    return (
        db.query(Document)
        .filter(Document.customer_id == customer_id)
        .order_by(Document.uploaded_at.desc())
        .all()
    )


# ==========================================
# Delete Document
# ==========================================
def delete_document(
    db: Session,
    document_id: int
):

    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if not document:
        return None

    document_name = document.file_name

    # Delete physical file
    if os.path.exists(document.file_path):
        os.remove(document.file_path)

    db.delete(document)
    db.commit()

    # ==========================================
    # Activity Log
    # ==========================================
    log_activity(
        db=db,
        module="Document",
        action="Delete",
        description=f"Document '{document_name}' deleted",
    )

    # ==========================================
    # Notification
    # ==========================================
    send_notification(
        db=db,
        user_id=1,
        title="Document Deleted",
        message=f"'{document_name}' was deleted.",
        notification_type="Document",
    )

    return {
        "message": "Document deleted successfully"
    }