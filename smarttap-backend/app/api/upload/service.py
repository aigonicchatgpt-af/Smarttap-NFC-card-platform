import os
import uuid
import shutil

from fastapi import UploadFile, HTTPException

ALLOWED_IMAGE = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp"
}

ALLOWED_PDF = {
    ".pdf"
}


def save_file(file: UploadFile, folder: str):

    extension = os.path.splitext(file.filename)[1].lower()

    if extension not in ALLOWED_IMAGE | ALLOWED_PDF:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type"
        )

    filename = f"{uuid.uuid4()}{extension}"

    directory = f"app/uploads/{folder}"

    os.makedirs(directory, exist_ok=True)

    path = os.path.join(directory, filename)

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return filename, path, extension