from datetime import datetime, timedelta

from fastapi import APIRouter

router = APIRouter(
    prefix="/calendar",
    tags=["Calendar"]
)


# ------------------------------------
# Available Time Slots
# ------------------------------------
@router.get("/slots")
def get_available_slots(date: str):
    """
    Example:
    /calendar/slots?date=2026-07-30
    """

    slots = [
        "09:00 AM",
        "10:00 AM",
        "11:00 AM",
        "12:00 PM",
        "02:00 PM",
        "03:00 PM",
        "04:00 PM",
        "05:00 PM",
    ]

    return {
        "date": date,
        "available_slots": slots
    }


# ------------------------------------
# Weekly Calendar
# ------------------------------------
@router.get("/week")
def get_week_calendar():
    today = datetime.today()

    week = []

    for i in range(7):
        day = today + timedelta(days=i)

        week.append({
            "date": day.strftime("%Y-%m-%d"),
            "day": day.strftime("%A")
        })

    return week


# ------------------------------------
# Monthly Calendar
# ------------------------------------
@router.get("/month")
def get_month_calendar():
    today = datetime.today()

    return {
        "month": today.strftime("%B"),
        "year": today.year
    }