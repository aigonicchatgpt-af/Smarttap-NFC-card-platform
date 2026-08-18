from fastapi import APIRouter
from fastapi import Depends
from fastapi import UploadFile
from fastapi import File
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.upload import Upload
from app.api.upload.service import save_file

router = APIRouter(
    prefix="/upload",
    tags=["File Upload"]
)


@router.post("/profile")
def upload_profile(
        file: UploadFile = File(...),
        db: Session = Depends(get_db),
        current_user=Depends(get_current_user)
):

    filename, path, extension = save_file(
        file,
        "profiles"
    )

    upload = Upload(

        user_id=current_user.id,

        file_name=filename,

        original_name=file.filename,

        file_type=extension,

        file_path=path

    )

    db.add(upload)

    db.commit()

    db.refresh(upload)

    return upload