from dotenv import load_dotenv
import os


load_dotenv()


MYSQL_HOST = os.getenv("MYSQL_HOST")
MYSQL_PORT = os.getenv("MYSQL_PORT")
MYSQL_USER = os.getenv("MYSQL_USER")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")

EMAIL_USERNAME = os.getenv("EMAIL_USERNAME")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")

BASE_URL = os.getenv("BASE_URL")

# ==========================================================
# FRONTEND PUBLIC URL
# Used for QR code public card links
# ==========================================================

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://192.168.1.40:5173",
)

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")


ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv(
        "ACCESS_TOKEN_EXPIRE_MINUTES",
        "15",
    )
)


REFRESH_TOKEN_EXPIRE_DAYS = int(
    os.getenv(
        "REFRESH_TOKEN_EXPIRE_DAYS",
        "7",
    )
)


# ==========================================================
# DEVELOPMENT DEBUG
# Remove these prints in production
# ==========================================================

print("SECRET_KEY =", SECRET_KEY)
print("ALGORITHM =", ALGORITHM)
print(
    "ACCESS_TOKEN_EXPIRE_MINUTES =",
    ACCESS_TOKEN_EXPIRE_MINUTES,
)
print(
    "REFRESH_TOKEN_EXPIRE_DAYS =",
    REFRESH_TOKEN_EXPIRE_DAYS,
)

print(
    "FRONTEND_URL =",
    FRONTEND_URL,
)