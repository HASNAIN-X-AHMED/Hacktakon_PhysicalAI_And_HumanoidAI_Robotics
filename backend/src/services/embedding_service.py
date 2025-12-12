from openai import OpenAI
import os
from typing import List, Dict, Any
import numpy as np
from ..utils import log_error, log_info


class EmbeddingService:
    """Service class for handling text embeddings using OpenAI"""

    def __init__(self):
        # Initialize OpenAI client
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable is required")
        self.openai_client = OpenAI(api_key=api_key)

        # Set the embedding model
        self.embedding_model = "text-embedding-ada-002"

    def get_embedding(self, text: str) -> List[float]:
        """Get embedding for a single text"""
        try:
            log_info(f"Generating embedding for text of length {len(text)}", "EmbeddingService.get_embedding")

            response = self.openai_client.embeddings.create(
                input=text,
                model=self.embedding_model
            )

            embedding = response.data[0].embedding
            log_info(f"Generated embedding of dimension {len(embedding)}", "EmbeddingService.get_embedding")

            return embedding

        except Exception as e:
            log_error(e, "EmbeddingService.get_embedding")
            raise

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Get embeddings for a list of texts"""
        try:
            log_info(f"Generating embeddings for {len(texts)} texts", "EmbeddingService.get_embeddings")

            # OpenAI allows up to 2048 texts in a single request
            batch_size = min(2048, len(texts))
            all_embeddings = []

            for i in range(0, len(texts), batch_size):
                batch = texts[i:i + batch_size]
                response = self.openai_client.embeddings.create(
                    input=batch,
                    model=self.embedding_model
                )

                batch_embeddings = [item.embedding for item in response.data]
                all_embeddings.extend(batch_embeddings)

            log_info(f"Generated {len(all_embeddings)} embeddings", "EmbeddingService.get_embeddings")
            return all_embeddings

        except Exception as e:
            log_error(e, "EmbeddingService.get_embeddings")
            raise

    def cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculate cosine similarity between two vectors"""
        try:
            # Convert to numpy arrays
            v1 = np.array(vec1)
            v2 = np.array(vec2)

            # Calculate cosine similarity
            dot_product = np.dot(v1, v2)
            norm_v1 = np.linalg.norm(v1)
            norm_v2 = np.linalg.norm(v2)

            if norm_v1 == 0 or norm_v2 == 0:
                return 0.0

            similarity = dot_product / (norm_v1 * norm_v2)
            return float(similarity)

        except Exception as e:
            log_error(e, "EmbeddingService.cosine_similarity")
            raise

    def find_most_similar_texts(self, query_embedding: List[float],
                                text_embeddings: List[List[float]],
                                texts: List[str],
                                top_k: int = 5) -> List[Dict[str, Any]]:
        """Find the most similar texts to the query"""
        try:
            log_info(f"Finding {top_k} most similar texts", "EmbeddingService.find_most_similar_texts")

            similarities = []
            for i, text_embedding in enumerate(text_embeddings):
                similarity = self.cosine_similarity(query_embedding, text_embedding)
                similarities.append((similarity, i))

            # Sort by similarity in descending order
            similarities.sort(key=lambda x: x[0], reverse=True)

            # Get top_k results
            top_similarities = similarities[:top_k]

            results = []
            for similarity, idx in top_similarities:
                results.append({
                    "text": texts[idx],
                    "similarity": similarity,
                    "index": idx
                })

            log_info(f"Found {len(results)} similar texts", "EmbeddingService.find_most_similar_texts")
            return results

        except Exception as e:
            log_error(e, "EmbeddingService.find_most_similar_texts")
            raise

    def chunk_text(self, text: str, chunk_size: int = 512, overlap: int = 50) -> List[str]:
        """Split text into overlapping chunks for better embedding"""
        try:
            log_info(f"Chunking text of length {len(text)} with size {chunk_size}", "EmbeddingService.chunk_text")

            words = text.split()
            chunks = []

            for i in range(0, len(words), chunk_size - overlap):
                chunk = " ".join(words[i:i + chunk_size])
                chunks.append(chunk)

                # Break if we've reached the end
                if i + chunk_size >= len(words):
                    break

            log_info(f"Created {len(chunks)} chunks", "EmbeddingService.chunk_text")
            return chunks

        except Exception as e:
            log_error(e, "EmbeddingService.chunk_text")
            raise