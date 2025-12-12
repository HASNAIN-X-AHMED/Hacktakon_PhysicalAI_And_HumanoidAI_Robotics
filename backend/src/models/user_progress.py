from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
import uuid
from datetime import datetime
from .user import User
from .chapter import Chapter


class UserProgressBase(SQLModel):
    user_id: str = Field(foreign_key="user.id")
    chapter_id: str = Field(foreign_key="chapter.id")
    completed: bool = Field(default=False)
    progress_percentage: float = Field(default=0.0)
    time_spent: int = Field(default=0)  # Time spent in seconds
    personalization_used: bool = Field(default=False)  # Track if personalization was used


class UserProgress(UserProgressBase, table=True):
    __tablename__ = "user_progress"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    last_accessed: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow, sa_column_kwargs={"onupdate": datetime.utcnow})

    # Relationships
    user: User = Relationship(back_populates="progress_records")
    chapter: Chapter = Relationship(back_populates="progress_records")