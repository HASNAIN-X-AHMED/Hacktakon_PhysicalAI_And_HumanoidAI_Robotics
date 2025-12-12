from fastapi import APIRouter, Depends
from sqlmodel import Session
from pydantic import BaseModel
from typing import Dict, Any
from ..database import get_session
from ..services.personalization_service import PersonalizationService
from ..utils import log_info, log_error

router = APIRouter()

class PersonalizeChapterRequest(BaseModel):
    user_id: str


@router.post("/personalize/chapter/{chapter_id}")
def personalize_chapter(
    chapter_id: str,
    request: PersonalizeChapterRequest,
    session: Session = Depends(get_session)
):
    """Personalize chapter content based on user profile"""
    try:
        log_info(f"Personalizing chapter {chapter_id} for user {request.user_id}", "Personalize API")

        personalization_service = PersonalizationService()
        personalized_content = personalization_service.personalize_chapter_content(
            session, chapter_id, request.user_id
        )

        return {
            "chapter_id": chapter_id,
            "user_id": request.user_id,
            "personalized_content": personalized_content
        }

    except Exception as e:
        log_error(e, "Personalize API personalize_chapter")
        raise


@router.get("/personalize/recommendations/{user_id}")
def get_recommendations(
    user_id: str,
    limit: int = 5,
    session: Session = Depends(get_session)
):
    """Get personalized chapter recommendations for a user"""
    try:
        log_info(f"Getting recommendations for user {user_id}", "Personalize API")

        personalization_service = PersonalizationService()
        recommendations = personalization_service.get_user_recommendations(
            session, user_id, limit
        )

        return {
            "user_id": user_id,
            "recommendations": recommendations
        }

    except Exception as e:
        log_error(e, "Personalize API get_recommendations")
        raise


@router.get("/personalize/difficulty/{user_id}/{chapter_id}")
def get_difficulty_adjustment(
    user_id: str,
    chapter_id: str,
    session: Session = Depends(get_session)
):
    """Get difficulty adjustment recommendations for a specific user and chapter"""
    try:
        log_info(f"Getting difficulty adjustment for user {user_id}, chapter {chapter_id}", "Personalize API")

        personalization_service = PersonalizationService()
        adjustments = personalization_service.get_difficulty_adjustment(
            session, user_id, chapter_id
        )

        return {
            "user_id": user_id,
            "chapter_id": chapter_id,
            "adjustments": adjustments
        }

    except Exception as e:
        log_error(e, "Personalize API get_difficulty_adjustment")
        raise