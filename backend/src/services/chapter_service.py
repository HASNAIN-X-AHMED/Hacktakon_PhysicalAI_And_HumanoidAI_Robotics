from sqlmodel import Session, select
from typing import List, Optional
from ..models.chapter import Chapter
from ..models.user_progress import UserProgress
from ..utils import NotFoundError


class ChapterService:
    """Service class for handling chapter-related operations"""

    @staticmethod
    def get_all_chapters(session: Session) -> List[Chapter]:
        """Get all chapters ordered by module and order"""
        statement = select(Chapter).order_by(Chapter.module, Chapter.order)
        results = session.exec(statement)
        return results.all()

    @staticmethod
    def get_chapter_by_id(session: Session, chapter_id: str) -> Optional[Chapter]:
        """Get a chapter by its ID"""
        statement = select(Chapter).where(Chapter.id == chapter_id)
        result = session.exec(statement)
        return result.first()

    @staticmethod
    def get_chapter_by_slug(session: Session, slug: str) -> Optional[Chapter]:
        """Get a chapter by its slug"""
        statement = select(Chapter).where(Chapter.slug == slug)
        result = session.exec(statement)
        return result.first()

    @staticmethod
    def create_chapter(session: Session, chapter_data: Chapter) -> Chapter:
        """Create a new chapter"""
        session.add(chapter_data)
        session.commit()
        session.refresh(chapter_data)
        return chapter_data

    @staticmethod
    def update_chapter(session: Session, chapter_id: str, chapter_data: dict) -> Chapter:
        """Update an existing chapter"""
        chapter = ChapterService.get_chapter_by_id(session, chapter_id)
        if not chapter:
            raise NotFoundError("Chapter", chapter_id)

        # Update fields
        for field, value in chapter_data.items():
            if hasattr(chapter, field):
                setattr(chapter, field, value)

        session.add(chapter)
        session.commit()
        session.refresh(chapter)
        return chapter

    @staticmethod
    def delete_chapter(session: Session, chapter_id: str) -> bool:
        """Delete a chapter by its ID"""
        chapter = ChapterService.get_chapter_by_id(session, chapter_id)
        if not chapter:
            raise NotFoundError("Chapter", chapter_id)

        session.delete(chapter)
        session.commit()
        return True