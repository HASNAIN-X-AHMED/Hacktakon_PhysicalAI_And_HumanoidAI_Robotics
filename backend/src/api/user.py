from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from typing import List
from pydantic import BaseModel
from ..database import get_session
from ..models.user import User
from ..services.user_service import UserService
from ..utils import NotFoundError, log_error, log_info

router = APIRouter()


class UserCreateRequest(BaseModel):
    email: str
    name: str
    hardware_background: str = None
    software_background: str = None


class UserUpdateRequest(BaseModel):
    name: str = None
    hardware_background: str = None
    software_background: str = None


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    hardware_background: str = None
    software_background: str = None
    created_at: str
    updated_at: str


@router.post("/user/profile", response_model=UserResponse)
def create_or_update_user_profile(
    user_data: UserCreateRequest,
    session: Session = Depends(get_session)
):
    """Create or update user profile"""
    try:
        log_info(f"Creating/updating user profile for: {user_data.email}", "User API")

        # Check if user exists
        existing_user = UserService.get_user_by_email(session, user_data.email)

        if existing_user:
            # Update existing user
            update_data = user_data.dict(exclude_unset=True)
            updated_user = UserService.update_user(session, existing_user.id, update_data)
            return UserResponse(
                id=updated_user.id,
                email=updated_user.email,
                name=updated_user.name,
                hardware_background=updated_user.hardware_background,
                software_background=updated_user.software_background,
                created_at=updated_user.created_at.isoformat(),
                updated_at=updated_user.updated_at.isoformat()
            )
        else:
            # Create new user
            created_user = UserService.create_user(session, user_data.dict())
            return UserResponse(
                id=created_user.id,
                email=created_user.email,
                name=created_user.name,
                hardware_background=created_user.hardware_background,
                software_background=created_user.software_background,
                created_at=created_user.created_at.isoformat(),
                updated_at=created_user.updated_at.isoformat()
            )

    except ValueError as e:
        # User already exists with this email
        raise HTTPException(status_code=409, detail=str(e))
    except Exception as e:
        log_error(e, "User API create_or_update_user_profile")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/user/profile", response_model=UserResponse)
def get_user_profile(
    email: str,
    session: Session = Depends(get_session)
):
    """Get user profile by email"""
    try:
        log_info(f"Getting user profile for: {email}", "User API")

        user = UserService.get_user_by_email(session, email)
        if not user:
            raise NotFoundError("User", f"email: {email}")

        return UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            hardware_background=user.hardware_background,
            software_background=user.software_background,
            created_at=user.created_at.isoformat(),
            updated_at=user.updated_at.isoformat()
        )

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "User API get_user_profile")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/user/profile/{user_id}", response_model=UserResponse)
def get_user_profile_by_id(
    user_id: str,
    session: Session = Depends(get_session)
):
    """Get user profile by user ID"""
    try:
        log_info(f"Getting user profile for ID: {user_id}", "User API")

        user = UserService.get_user_by_id(session, user_id)
        if not user:
            raise NotFoundError("User", user_id)

        return UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            hardware_background=user.hardware_background,
            software_background=user.software_background,
            created_at=user.created_at.isoformat(),
            updated_at=user.updated_at.isoformat()
        )

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "User API get_user_profile_by_id")
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/user/profile/{user_id}", response_model=UserResponse)
def update_user_profile(
    user_id: str,
    user_data: UserUpdateRequest,
    session: Session = Depends(get_session)
):
    """Update user profile"""
    try:
        log_info(f"Updating user profile for ID: {user_id}", "User API")

        updated_user = UserService.update_user(session, user_id, user_data.dict(exclude_unset=True))
        return UserResponse(
            id=updated_user.id,
            email=updated_user.email,
            name=updated_user.name,
            hardware_background=updated_user.hardware_background,
            software_background=updated_user.software_background,
            created_at=updated_user.created_at.isoformat(),
            updated_at=updated_user.updated_at.isoformat()
        )

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "User API update_user_profile")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/user/profile/{user_id}")
def delete_user_profile(
    user_id: str,
    session: Session = Depends(get_session)
):
    """Delete user profile"""
    try:
        log_info(f"Deleting user profile for ID: {user_id}", "User API")

        success = UserService.delete_user(session, user_id)
        if not success:
            raise NotFoundError("User", user_id)

        return {"message": "User profile deleted successfully"}

    except NotFoundError:
        raise
    except Exception as e:
        log_error(e, "User API delete_user_profile")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    session: Session = Depends(get_session)
):
    """Get all users (admin endpoint)"""
    try:
        log_info("Getting all users", "User API")

        users = UserService.get_all_users(session)
        return [
            UserResponse(
                id=user.id,
                email=user.email,
                name=user.name,
                hardware_background=user.hardware_background,
                software_background=user.software_background,
                created_at=user.created_at.isoformat(),
                updated_at=user.updated_at.isoformat()
            )
            for user in users
        ]

    except Exception as e:
        log_error(e, "User API get_all_users")
        raise HTTPException(status_code=500, detail=str(e))