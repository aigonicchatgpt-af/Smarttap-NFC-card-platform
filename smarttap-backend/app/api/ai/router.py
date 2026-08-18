from fastapi import APIRouter

from app.api.ai.chatbot import router as chatbot_router
from app.api.ai.bio_generator import router as bio_router
from app.api.ai.suggestions import router as suggestions_router
from app.api.ai.faq import router as faq_router


# =========================================================
# AI MAIN ROUTER
# =========================================================

router = APIRouter(
    prefix="/ai",
    tags=["AiGO AI Copilot"],
)


# =========================================================
# INCLUDE AI MODULES
# =========================================================

router.include_router(chatbot_router)
router.include_router(bio_router)
router.include_router(suggestions_router)
router.include_router(faq_router)


# =========================================================
# AI HEALTH CHECK
# =========================================================

@router.get("/health")
def ai_health():
    return {
        "success": True,
        "service": "AiGO SmartTap AI Copilot",
        "status": "online",
        "modules": [
            "chatbot",
            "bio-generator",
            "suggestions",
            "faq",
        ],
    }