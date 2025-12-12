from sqlmodel import SQLModel, Field
from typing import Optional
import uuid
from datetime import datetime


class MetadataBase(SQLModel):
    key: str = Field(max_length=255)
    value: str


class Metadata(MetadataBase, table=True):
    __tablename__ = "metadata"

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)