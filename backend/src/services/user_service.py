from sqlmodel import Session, select
from typing import Optional
import uuid
from datetime import datetime
from ..models.user import User
from ..utils import NotFoundError, log_error, log_info


class UserService:
    """Service class for handling user-related operations"""

    @staticmethod
    def get_user_by_id(session: Session, user_id: str) -> Optional[User]:
        """Get a user by their ID"""
        statement = select(User).where(User.id == user_id)
        result = session.exec(statement)
        return result.first()

    @staticmethod
    def get_user_by_email(session: Session, email: str) -> Optional[User]:
        """Get a user by their email"""
        statement = select(User).where(User.email == email)
        result = session.exec(statement)
        return result.first()

    @staticmethod
    def create_user(session: Session, user_data: dict) -> User:
        """Create a new user"""
        # Check if user already exists
        existing_user = UserService.get_user_by_email(session, user_data['email'])
        if existing_user:
            raise ValueError(f"User with email {user_data['email']} already exists")

        # Create new user
        user = User(
            email=user_data['email'],
            name=user_data['name'],
            hardware_background=user_data.get('hardware_background'),
            software_background=user_data.get('software_background')
        )

        session.add(user)
        session.commit()
        session.refresh(user)

        log_info(f"Created new user: {user.email}", "UserService.create_user")
        return user

    @staticmethod
    def update_user(session: Session, user_id: str, user_data: dict) -> User:
        """Update an existing user"""
        user = UserService.get_user_by_id(session, user_id)
        if not user:
            raise NotFoundError("User", user_id)

        # Update fields
        for field, value in user_data.items():
            if hasattr(user, field) and field != 'id':  # Don't update ID
                setattr(user, field, value)

        user.updated_at = datetime.utcnow()
        session.add(user)
        session.commit()
        session.refresh(user)

        log_info(f"Updated user: {user.email}", "UserService.update_user")
        return user

    @staticmethod
    def delete_user(session: Session, user_id: str) -> bool:
        """Delete a user by their ID"""
        user = UserService.get_user_by_id(session, user_id)
        if not user:
            raise NotFoundError("User", user_id)

        session.delete(user)
        session.commit()

        log_info(f"Deleted user: {user.email}", "UserService.delete_user")
        return True

    @staticmethod
    def get_all_users(session: Session):
        """Get all users"""
        statement = select(User)
        results = session.exec(statement)
        return results.all()