from fastapi import APIRouter, Depends
from sqlmodel import Session
from pydantic import BaseModel
from typing import List, Optional
from ..database import get_session
from ..models.user_progress import UserProgress, UserProgressCreate, UserProgressUpdate, UserProgressRead
from ..services.user_progress_service import UserProgressService
from ..utils import log_info, log_error, NotFoundError

router = APIRouter()


class UpdateProgressRequest(BaseModel):
    progress_percentage: float
    time_spent: int
    completed: Optional[bool] = None
    personalization_used: Optional[bool] = None


@router.post("/user-progress", response_model=UserProgressRead)
def create_user_progress(
    progress_data: UserProgressCreate,
    session: Session = Depends(get_session)
):
    """Create a new user progress record"""
    try:
        log_info(f"Creating progress record for user {progress_data.user_id}, chapter {progress_data.chapter_id}", "UserProgress API")

        progress = UserProgressService.create_user_progress(session, progress_data)
        return progress

    except Exception as e:
        log_error(e, "UserProgress API create_user_progress")
        raise


@router.get("/user-progress/{user_id}/{chapter_id}", response_model=UserProgressRead)
def get_user_progress(
    user_id: str,
    chapter_id: str,
    session: Session = Depends(get_session)
):
    """Get user progress for a specific chapter"""
    try:
        log_info(f"Getting progress for user {user_id}, chapter {chapter_id}", "UserProgress API")

        progress = UserProgressService.get_user_progress(session, user_id, chapter_id)
        if not progress:
            raise NotFoundError("UserProgress", f"user_id: {user_id}, chapter_id: {chapter_id}")

        return progress

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "UserProgress API get_user_progress")
        raise


@router.get("/user-progress/user/{user_id}", response_model=List[UserProgressRead])
def get_all_user_progress(
    user_id: str,
    session: Session = Depends(get_session)
):
    """Get all progress records for a user"""
    try:
        log_info(f"Getting all progress for user {user_id}", "UserProgress API")

        progress_list = UserProgressService.get_all_user_progress(session, user_id)
        return progress_list

    except Exception as e:
        log_error(e, "UserProgress API get_all_user_progress")
        raise


@router.put("/user-progress/{user_id}/{chapter_id}", response_model=UserProgressRead)
def update_user_progress(
    user_id: str,
    chapter_id: str,
    update_data: UpdateProgressRequest,
    session: Session = Depends(get_session)
):
    """Update user progress for a specific chapter"""
    try:
        log_info(f"Updating progress for user {user_id}, chapter {chapter_id}", "UserProgress API")

        progress = UserProgressService.update_progress_for_chapter(
            session,
            user_id,
            chapter_id,
            update_data.progress_percentage,
            update_data.time_spent,
            update_data.completed,
            update_data.personalization_used
        )
        return progress

    except Exception as e:
        log_error(e, "UserProgress API update_user_progress")
        raise


@router.post("/user-progress/{user_id}/{chapter_id}/complete")
def mark_chapter_completed(
    user_id: str,
    chapter_id: str,
    time_spent: int = 0,
    personalization_used: bool = False,
    session: Session = Depends(get_session)
):
    """Mark a chapter as completed for a user"""
    try:
        log_info(f"Marking chapter {chapter_id} as completed for user {user_id}", "UserProgress API")

        progress = UserProgressService.mark_chapter_completed(
            session, user_id, chapter_id, time_spent, personalization_used
        )
        return {"message": "Chapter marked as completed", "progress": progress}

    except Exception as e:
        log_error(e, "UserProgress API mark_chapter_completed")
        raise


@router.post("/user-progress/{user_id}/{chapter_id}/personalization")
def track_personalization_usage(
    user_id: str,
    chapter_id: str,
    session: Session = Depends(get_session)
):
    """Track that personalization was used for a chapter"""
    try:
        log_info(f"Tracking personalization usage for user {user_id}, chapter {chapter_id}", "UserProgress API")

        progress = UserProgressService.track_personalization_usage(session, user_id, chapter_id)
        return {"message": "Personalization usage tracked", "progress": progress}

    except Exception as e:
        log_error(e, "UserProgress API track_personalization_usage")
        raise