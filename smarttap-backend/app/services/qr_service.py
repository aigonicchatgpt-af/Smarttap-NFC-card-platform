import os
import qrcode

from app.core.config import FRONTEND_URL


def generate_qr(slug: str):

    # ==========================================
    # QR Storage Folder
    # ==========================================

    qr_folder = "uploads/qr"

    os.makedirs(
        qr_folder,
        exist_ok=True
    )

    # ==========================================
    # QR File Name
    # ==========================================

    filename = f"{slug}.png"

    filepath = os.path.join(
        qr_folder,
        filename
    )

    # ==========================================
    # Public SmartTap Frontend URL
    # ==========================================

    url = f"{FRONTEND_URL}/card/{slug}"

    # ==========================================
    # Generate QR
    # ==========================================

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )

    qr.add_data(url)

    qr.make(
        fit=True
    )

    qr_image = qr.make_image(
        fill_color="black",
        back_color="white"
    )

    # ==========================================
    # Save QR
    # ==========================================

    qr_image.save(filepath)

    return filepath, url