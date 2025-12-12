from sqlmodel import Session, select
from typing import Optional, List
from datetime import datetime
from ..models.user_progress import UserProgress, UserProgressCreate, UserProgressUpdate
from ..utils import NotFoundError, log_error, log_info


class UserProgressService:
    """Service class for handling user progress tracking"""

    @staticmethod
    def get_user_progress(session: Session, user_id: str, chapter_id: str) -> Optional[UserProgress]:
        """Get user progress for a specific chapter"""
        statement = select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.chapter_id == chapter_id
        )
        result = session.exec(statement)
        return result.first()

    @staticmethod
    def get_all_user_progress(session: Session, user_id: str) -> List[UserProgress]:
        """Get all progress records for a user"""
        statement = select(UserProgress).where(UserProgress.user_id == user_id)
        result = session.exec(statement)
        return result.all()

    @staticmethod
    def get_all_chapter_progress(session: Session, chapter_id: str) -> List[UserProgress]:
        """Get all progress records for a chapter"""
        statement = select(UserProgress).where(UserProgress.chapter_id == chapter_id)
        result = session.exec(statement)
        return result.all()

    @staticmethod
    def create_user_progress(session: Session, progress_data: UserProgressCreate) -> UserProgress:
        """Create a new user progress record"""
        # Check if progress record already exists
        existing_progress = UserProgressService.get_user_progress(
            session, progress_data.user_id, progress_data.chapter_id
        )
        if existing_progress:
            # Update the existing record instead of creating a new one
            update_data = UserProgressUpdate(
                completed=progress_data.completed,
                progress_percentage=progress_data.progress_percentage,
                time_spent=progress_data.time_spent,
                personalization_used=progress_data.personalization_used
            )
            return UserProgressService.update_user_progress(
                session, existing_progress.id, update_data
            )

        # Create new progress record
        progress = UserProgress(
            user_id=progress_data.user_id,
            chapter_id=progress_data.chapter_id,
            completed=progress_data.completed,
            progress_percentage=progress_data.progress_percentage,
            time_spent=progress_data.time_spent,
            personalization_used=progress_data.personalization_used
        )

        session.add(progress)
        session.commit()
        session.refresh(progress)

        log_info(f"Created progress record for user {progress_data.user_id}, chapter {progress_data.chapter_id}", "UserProgressService.create_user_progress")
        return progress

    @staticmethod
    def update_user_progress(session: Session, progress_id: str, progress_data: UserProgressUpdate) -> UserProgress:
        """Update an existing user progress record"""
        progress = session.get(UserProgress, progress_id)
        if not progress:
            raise NotFoundError("UserProgress", progress_id)

        # Update fields
        for field, value in progress_data.dict(exclude_unset=True).items():
            if hasattr(progress, field) and field != 'id':
                setattr(progress, field, value)

        # Update the last accessed timestamp
        progress.last_accessed = datetime.utcnow()
        session.add(progress)
        session.commit()
        session.refresh(progress)

        log_info(f"Updated progress record {progress_id}", "UserProgressService.update_user_progress")
        return progress

    @staticmethod
    def update_progress_for_chapter(
        session: Session,
        user_id: str,
        chapter_id: str,
        progress_percentage: float,
        time_spent: int,
        completed: bool = None,
        personalization_used: bool = None
    ) -> UserProgress:
        """Update progress for a specific user and chapter"""
        progress = UserProgressService.get_user_progress(session, user_id, chapter_id)

        if progress:
            # Update existing progress
            update_data = UserProgressUpdate()
            if progress_percentage is not None:
                update_data.progress_percentage = progress_percentage
            if time_spent is not None:
                update_data.time_spent = time_spent
            if completed is not None:
                update_data.completed = completed
            if personalization_used is not None:
                update_data.personalization_used = personalization_used

            return UserProgressService.update_user_progress(session, progress.id, update_data)
        else:
            # Create new progress record
            create_data = UserProgressCreate(
                user_id=user_id,
                chapter_id=chapter_id,
                completed=completed or False,
                progress_percentage=progress_percentage or 0.0,
                time_spent=time_spent or 0,
                personalization_used=personalization_used or False
            )
            return UserProgressService.create_user_progress(session, create_data)

    @staticmethod
    def mark_chapter_completed(
        session: Session,
        user_id: str,
        chapter_id: str,
        time_spent: int = 0,
        personalization_used: bool = False
    ) -> UserProgress:
        """Mark a chapter as completed for a user"""
        return UserProgressService.update_progress_for_chapter(
            session, user_id, chapter_id, 100.0, time_spent, True, personalization_used
        )

    @staticmethod
    def track_personalization_usage(
        session: Session,
        user_id: str,
        chapter_id: str
    ) -> UserProgress:
        """Track that personalization was used for a chapter"""
        progress = UserProgressService.get_user_progress(session, user_id, chapter_id)

        if progress:
            # Update the existing record to mark personalization as used
            update_data = UserProgressUpdate(personalization_used=True)
            return UserProgressService.update_user_progress(session, progress.id, update_data)
        else:
            # Create a new record with personalization used flag
            create_data = UserProgressCreate(
                user_id=user_id,
                chapter_id=chapter_id,
                completed=False,
                progress_percentage=0.0,
                time_spent=0,
                personalization_used=True
            )
            return UserProgressService.create_user_progress(session, create_data)