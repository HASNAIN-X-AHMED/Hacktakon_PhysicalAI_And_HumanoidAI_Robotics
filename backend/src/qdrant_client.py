from qdrant_client import QdrantClient
from qdrant_client.http import models
from typing import List, Dict, Any
import os
from dotenv import load_dotenv
from .utils import log_error

# Load environment variables
load_dotenv()

# Initialize Qdrant client
QDRANT_URL = os.getenv("QDRANT_URL")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")

if QDRANT_URL:
    client = QdrantClient(
        url=QDRANT_URL,
        api_key=QDRANT_API_KEY,
        prefer_grpc=True
    )
else:
    # For development, you can use an in-memory client
    client = QdrantClient(":memory:")

# Collection name for textbook content
COLLECTION_NAME = "textbook_content"


def initialize_qdrant_collection():
    """Initialize the Qdrant collection for storing textbook content embeddings"""
    try:
        # Check if collection exists
        collections = client.get_collections()
        collection_exists = any(col.name == COLLECTION_NAME for col in collections.collections)

        if not collection_exists:
            # Create collection with specified configuration
            client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=models.VectorParams(size=1536, distance=models.Distance.COSINE),  # OpenAI embedding size
            )

            print(f"Created Qdrant collection: {COLLECTION_NAME}")
        else:
            print(f"Qdrant collection {COLLECTION_NAME} already exists")
    except Exception as e:
        log_error(e, "initialize_qdrant_collection")
        raise


def upsert_textbook_content(content_id: str, content: str, metadata: Dict[str, Any]):
    """Upsert textbook content into Qdrant collection"""
    try:
        client.upsert(
            collection_name=COLLECTION_NAME,
            points=[
                models.PointStruct(
                    id=content_id,
                    vector=[0.0] * 1536,  # This would be replaced with actual embeddings
                    payload={
                        "content": content,
                        "metadata": metadata
                    }
                )
            ]
        )
    except Exception as e:
        log_error(e, "upsert_textbook_content")
        raise


def search_similar_content(query_vector: List[float], limit: int = 5):
    """Search for similar content in Qdrant collection"""
    try:
        results = client.search(
            collection_name=COLLECTION_NAME,
            query_vector=query_vector,
            limit=limit,
            with_payload=True
        )
        return results
    except Exception as e:
        log_error(e, "search_similar_content")
        raise


# Initialize the collection on startup
initialize_qdrant_collection()