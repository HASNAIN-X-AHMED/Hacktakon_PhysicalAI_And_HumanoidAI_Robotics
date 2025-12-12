from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from typing import List, Dict, Any
from pydantic import BaseModel
from ..database import get_session
from ..services.rag_service import RAGQueryService
from ..services.embedding_service import EmbeddingService
from ..models.rag_query import RAGQuery
from ..utils import NotFoundError, log_error, log_info
import os

router = APIRouter()

# Initialize services
rag_service = RAGQueryService()
embedding_service = EmbeddingService()


class RAGQueryRequest(BaseModel):
    query: str
    user_id: str = None


class RAGQueryResponse(BaseModel):
    response: str
    sources: List[str]
    query_id: str


class RAGUploadRequest(BaseModel):
    content: str
    content_id: str
    metadata: Dict[str, Any] = {}


@router.post("/rag/query", response_model=RAGQueryResponse)
def query_textbook(request: RAGQueryRequest, session: Session = Depends(get_session)):
    """Query textbook content using RAG approach"""
    try:
        log_info(f"Processing RAG query: {request.query}", "RAG API")

        result = rag_service.query_textbook_content(
            session=session,
            query=request.query,
            user_id=request.user_id
        )

        return RAGQueryResponse(
            response=result["response"],
            sources=result["sources"],
            query_id=result["query_id"]
        )

    except Exception as e:
        log_error(e, "RAG API query_textbook")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rag/query/{query_id}", response_model=RAGQuery)
def get_rag_query(query_id: str, session: Session = Depends(get_session)):
    """Get a specific RAG query by ID"""
    try:
        rag_query = rag_service.get_rag_query_by_id(session, query_id)
        if not rag_query:
            raise NotFoundError("RAG Query", query_id)
        return rag_query

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "RAG API get_rag_query")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rag/history/{user_id}", response_model=List[RAGQuery])
def get_user_rag_history(user_id: str, session: Session = Depends(get_session)):
    """Get RAG query history for a specific user"""
    try:
        queries = rag_service.get_queries_by_user(session, user_id)
        return queries

    except Exception as e:
        log_error(e, "RAG API get_user_rag_history")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/rag/upload")
def upload_content_for_rag(request: RAGUploadRequest):
    """Upload content for RAG indexing"""
    try:
        log_info(f"Uploading content for RAG with ID: {request.content_id}", "RAG API")

        # In a real implementation, this would:
        # 1. Chunk the content
        # 2. Generate embeddings
        # 3. Store in vector database (Qdrant)
        # For now, we'll just return a success message

        from ..qdrant_client import upsert_textbook_content
        upsert_textbook_content(request.content_id, request.content, request.metadata)

        return {"message": "Content uploaded successfully", "content_id": request.content_id}

    except Exception as e:
        log_error(e, "RAG API upload_content_for_rag")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/rag/index-all")
def index_all_textbook_content(session: Session = Depends(get_session)):
    """Index all textbook content for RAG search"""
    try:
        log_info("Starting full textbook content indexing", "RAG API")

        rag_service.index_textbook_content(session)

        return {"message": "All textbook content indexed successfully"}

    except Exception as e:
        log_error(e, "RAG API index_all_textbook_content")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rag/health")
def rag_health_check():
    """Health check for RAG service"""
    try:
        # Check if OpenAI API key is configured
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="OpenAI API key not configured")

        # Check if Qdrant is accessible
        # In a real implementation, we would test the connection
        # from ..qdrant_client import client
        # client.get_collections()  # This would test the connection

        return {"status": "healthy", "service": "RAG"}

    except Exception as e:
        log_error(e, "RAG API rag_health_check")
        raise HTTPException(status_code=500, detail=f"RAG service health check failed: {str(e)}")