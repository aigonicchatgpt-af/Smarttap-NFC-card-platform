from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.services.share_service import (
    get_card,
    copy_link,
    whatsapp_link,
    email_link,
    sms_link,
    generate_vcard,
)

router = APIRouter(
    prefix="/share",
    tags=["Share"]
)


@router.get("/link/{slug}")
def link(
    slug: str,
    db: Session = Depends(get_db)
):

    data = get_card(db, slug)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Card Not Found"
        )

    return copy_link(slug)


@router.get("/whatsapp/{slug}")
def whatsapp(
    slug: str,
    db: Session = Depends(get_db)
):

    data = get_card(db, slug)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Card Not Found"
        )

    return whatsapp_link(slug)


@router.get("/email/{slug}")
def email(
    slug: str,
    db: Session = Depends(get_db)
):

    data = get_card(db, slug)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Card Not Found"
        )

    return email_link(slug)


@router.get("/sms/{slug}")
def sms(
    slug: str,
    db: Session = Depends(get_db)
):

    data = get_card(db, slug)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Card Not Found"
        )

    return sms_link(slug)


@router.get("/vcard/{slug}")
def download_vcard(
    slug: str,
    db: Session = Depends(get_db)
):

    data = get_card(db, slug)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Card Not Found"
        )

    profile = data["profile"]
    company = data["company"]

    vcard = generate_vcard(
        profile,
        company
    )

    headers = {
        "Content-Disposition":
        f'attachment; filename="{profile.full_name}.vcf"'
    }

    return Response(
        content=vcard,
        media_type="text/vcard",
        headers=headers
    )