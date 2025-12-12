from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
import uuid
from datetime import datetime


class UserBase(SQLModel):
    email: str = Field(max_length=255, unique=True)
    name: str = Field(max_length=255)
    hardware_background: Optional[str] = Field(default=None)
    software_background: Optional[str] = Field(default=None)


class User(UserBase, table=True):
    __tablename__ = "users"

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    progress_records: List["UserProgress"] = Relationship(back_populates="user")