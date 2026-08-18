import os

from fastapi_mail import ConnectionConfig, FastMail, MessageSchema


conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT")),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
)


async def send_email(
    recipient: str,
    subject: str,
    body: str,
):

    message = MessageSchema(
        subject=subject,
        recipients=[recipient],
        body=body,
        subtype="plain",
    )

    fm = FastMail(conf)

    await fm.send_message(message)

def send_otp_email(email: str, otp: str):
    print(f"OTP for {email}: {otp}")