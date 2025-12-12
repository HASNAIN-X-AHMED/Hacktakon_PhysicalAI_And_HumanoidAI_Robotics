from sqlmodel import SQLModel, Field
from typing import Optional
import uuid
from datetime import datetime
import json


class RAGQueryBase(SQLModel):
    user_id: Optional[str] = None
    query_text: str
    response_text: str
    source_chapters: str = Field(default="[]")  # JSON string containing list of chapter IDs used for response


class RAGQuery(RAGQueryBase, table=True):
    __tablename__ = "rag_queries"

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)