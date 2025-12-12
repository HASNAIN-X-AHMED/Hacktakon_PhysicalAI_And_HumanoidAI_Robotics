from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from typing import List
from ..database import get_session
from ..models.chapter import Chapter
from ..services.chapter_service import ChapterService
from ..utils import NotFoundError

router = APIRouter()


@router.get("/chapters", response_model=List[Chapter])
def get_all_chapters(session: Session = Depends(get_session)):
    """Get all textbook chapters"""
    try:
        chapters = ChapterService.get_all_chapters(session)
        return chapters
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/chapters/{chapter_id}", response_model=Chapter)
def get_chapter(chapter_id: str, session: Session = Depends(get_session)):
    """Get a specific textbook chapter by ID"""
    try:
        chapter = ChapterService.get_chapter_by_id(session, chapter_id)
        if not chapter:
            raise NotFoundError("Chapter", chapter_id)
        return chapter
    except NotFoundError:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chapters", response_model=Chapter)
def create_chapter(chapter: Chapter, session: Session = Depends(get_session)):
    """Create a new textbook chapter"""
    try:
        created_chapter = ChapterService.create_chapter(session, chapter)
        return created_chapter
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/chapters/{chapter_id}", response_model=Chapter)
def update_chapter(
    chapter_id: str, chapter_data: dict, session: Session = Depends(get_session)
):
    """Update an existing textbook chapter"""
    try:
        updated_chapter = ChapterService.update_chapter(session, chapter_id, chapter_data)
        return updated_chapter
    except NotFoundError:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, session: Session = Depends(get_session)):
    """Delete a textbook chapter"""
    try:
        success = ChapterService.delete_chapter(session, chapter_id)
        if not success:
            raise NotFoundError("Chapter", chapter_id)
        return {"message": "Chapter deleted successfully"}
    except NotFoundError:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))