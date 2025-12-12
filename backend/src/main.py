from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .api.chapters import router as chapters_router
from .api.rag import router as rag_router
from .api.user import router as user_router
from .api.translation import router as translation_router
from .api.personalize import router as personalize_router
from .api.user_progress import router as user_progress_router
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting up AI-Native Robotics Textbook API")
    # Add any startup logic here (e.g., DB connection, cache initialization)

    yield

    # Shutdown
    logger.info("Shutting down AI-Native Robotics Textbook API")
    # Add any cleanup logic here


app = FastAPI(
    title="AI-Native Robotics Textbook API",
    description="API for the AI-Native Robotics Textbook Platform with RAG functionality",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, configure this properly
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(chapters_router, prefix="/api", tags=["chapters"])
app.include_router(rag_router, prefix="/api", tags=["rag"])
app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(translation_router, prefix="/api", tags=["translation"])
app.include_router(personalize_router, prefix="/api", tags=["personalize"])
app.include_router(user_progress_router, prefix="/api", tags=["user_progress"])

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI-Native Robotics Textbook API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)