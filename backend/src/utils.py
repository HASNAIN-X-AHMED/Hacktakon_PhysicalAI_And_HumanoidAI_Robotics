from fastapi import HTTPException, status
from typing import Dict, Any
import logging

# Configure logging
logger = logging.getLogger(__name__)


class CustomException(HTTPException):
    """Custom exception class for the application"""
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)
        logger.error(f"CustomException: {detail}, Status: {status_code}")


class NotFoundError(CustomException):
    """Exception for resource not found errors"""
    def __init__(self, resource: str, resource_id: str):
        detail = f"{resource} with id {resource_id} not found"
        super().__init__(detail=detail, status_code=status.HTTP_404_NOT_FOUND)


class ValidationError(CustomException):
    """Exception for validation errors"""
    def __init__(self, detail: str):
        super().__init__(detail=detail, status_code=status.HTTP_422_UNPROCESSABLE_ENTITY)


def log_error(error: Exception, context: str = ""):
    """Log error with context"""
    logger.error(f"Error in {context}: {str(error)}", exc_info=True)


def log_info(message: str, context: str = ""):
    """Log info message with context"""
    logger.info(f"{context}: {message}")


def log_warning(message: str, context: str = ""):
    """Log warning message with context"""
    logger.warning(f"{context}: {message}")