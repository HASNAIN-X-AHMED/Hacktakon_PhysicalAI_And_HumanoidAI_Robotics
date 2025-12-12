from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
import uuid
from datetime import datetime


class ChapterBase(SQLModel):
    title: str = Field(max_length=255)
    content: str
    content_ur: Optional[str] = Field(default=None)
    module: str = Field(max_length=100)
    order: int
    slug: Optional[str] = Field(default=None, max_length=255)


class Chapter(ChapterBase, table=True):
    __tablename__ = "chapters"

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    progress_records: List["UserProgress"] = Relationship(back_populates="chapter")