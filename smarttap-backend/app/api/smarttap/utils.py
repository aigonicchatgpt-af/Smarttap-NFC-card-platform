import os
import qrcode


UPLOAD_DIR = "uploads/qr"


def generate_qr(slug: str):

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    public_url = f"http://127.0.0.1:8000/smarttap/{slug}"

    img = qrcode.make(public_url)

    filename = f"{slug}.png"

    path = os.path.join(UPLOAD_DIR, filename)

    img.save(path)

    return path, public_url