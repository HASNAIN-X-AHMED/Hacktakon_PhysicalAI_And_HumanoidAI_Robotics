from sqlmodel import Session, select
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
from openai import OpenAI
import os
import json
from ..models.rag_query import RAGQuery
from ..models.chapter import Chapter
from ..qdrant_client import search_similar_content, upsert_textbook_content
from ..utils import NotFoundError, log_error, log_info


class RAGQueryService:
    """Service class for handling RAG (Retrieval-Augmented Generation) operations"""

    def __init__(self):
        # Initialize OpenAI client
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable is required")
        self.openai_client = OpenAI(api_key=api_key)

    def create_rag_query(
        self, session: Session, user_id: Optional[str], query_text: str, response_text: str, source_chapters: List[str]
    ) -> RAGQuery:
        """Create a new RAG query record"""
        rag_query = RAGQuery(
            user_id=user_id,
            query_text=query_text,
            response_text=response_text,
            source_chapters=json.dumps(source_chapters)  # Convert list to JSON string
        )
        session.add(rag_query)
        session.commit()
        session.refresh(rag_query)
        return rag_query

    def get_rag_query_by_id(self, session: Session, query_id: str) -> Optional[RAGQuery]:
        """Get a RAG query by its ID"""
        statement = select(RAGQuery).where(RAGQuery.id == query_id)
        result = session.exec(statement)
        return result.first()

    def get_source_chapters_list(self, rag_query: RAGQuery) -> List[str]:
        """Get the source chapters as a list from the JSON string"""
        try:
            return json.loads(rag_query.source_chapters)
        except (json.JSONDecodeError, TypeError):
            # If JSON parsing fails, return an empty list
            return []

    def get_queries_by_user(self, session: Session, user_id: str) -> List[RAGQuery]:
        """Get all RAG queries for a specific user"""
        statement = select(RAGQuery).where(RAGQuery.user_id == user_id).order_by(RAGQuery.created_at.desc())
        results = session.exec(statement)
        return results.all()

    def query_textbook_content(self, session: Session, query: str, user_id: Optional[str] = None) -> Dict[str, Any]:
        """Query textbook content using RAG approach"""
        try:
            log_info(f"Processing RAG query: {query}", "RAGQueryService.query_textbook_content")

            # Get all chapters to use as context
            chapter_statement = select(Chapter)
            chapters_result = session.exec(chapter_statement)
            chapters = chapters_result.all()

            # Build context from chapters
            context = ""
            source_chapters = []
            for chapter in chapters:
                context += f"\n\n### {chapter.title}\n{chapter.content}\n"
                source_chapters.append(chapter.id)

            # Prepare the prompt for OpenAI
            prompt = f"""
            You are an AI assistant for the AI-Native Robotics Textbook.
            Use the following context to answer the user's question.
            If the answer is not in the context, say so clearly.

            Context:
            {context}

            Question: {query}

            Answer:
            """

            # Call OpenAI API to generate response
            response = self.openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are an AI assistant for the AI-Native Robotics Textbook. Answer questions based on the provided textbook content."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=500,
                temperature=0.3
            )

            answer = response.choices[0].message.content

            # Create a record of this query
            rag_query = self.create_rag_query(
                session=session,
                user_id=user_id,
                query_text=query,
                response_text=answer,
                source_chapters=source_chapters
            )

            log_info(f"RAG query completed successfully", "RAGQueryService.query_textbook_content")

            return {
                "response": answer,
                "sources": source_chapters,
                "query_id": rag_query.id
            }

        except Exception as e:
            log_error(e, "RAGQueryService.query_textbook_content")
            raise

    def index_textbook_content(self, session: Session):
        """Index all textbook content for RAG search"""
        try:
            log_info("Starting textbook content indexing", "RAGQueryService.index_textbook_content")

            # Get all chapters
            chapter_statement = select(Chapter)
            chapters_result = session.exec(chapter_statement)
            chapters = chapters_result.all()

            # Index each chapter in Qdrant
            for chapter in chapters:
                content_id = f"chapter_{chapter.id}"
                metadata = {
                    "chapter_id": chapter.id,
                    "title": chapter.title,
                    "module": chapter.module
                }

                # In a real implementation, we would generate embeddings here
                # For now, we'll just store the content
                upsert_textbook_content(content_id, chapter.content, metadata)

            log_info(f"Indexed {len(chapters)} chapters", "RAGQueryService.index_textbook_content")

        except Exception as e:
            log_error(e, "RAGQueryService.index_textbook_content")
            raise