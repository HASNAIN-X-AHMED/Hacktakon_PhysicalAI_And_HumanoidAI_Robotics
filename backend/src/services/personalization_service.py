from sqlmodel import Session
from typing import Dict, Any, List
from ..models.user import User
from ..models.chapter import Chapter
from ..services.user_service import UserService
from ..services.chapter_service import ChapterService
from ..utils import NotFoundError, log_error, log_info
import openai
import os


class PersonalizationService:
    """Service class for handling content personalization based on user profiles"""

    def __init__(self):
        # Initialize OpenAI client
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable is required")
        self.openai_client = openai.OpenAI(api_key=api_key)

    def personalize_chapter_content(
        self,
        session: Session,
        chapter_id: str,
        user_id: str
    ) -> str:
        """Personalize chapter content based on user profile"""
        try:
            log_info(f"Personalizing chapter {chapter_id} for user {user_id}", "PersonalizationService")

            # Get user profile
            user = UserService.get_user_by_id(session, user_id)
            if not user:
                raise NotFoundError("User", user_id)

            # Get chapter content
            chapter = ChapterService.get_chapter_by_id(session, chapter_id)
            if not chapter:
                raise NotFoundError("Chapter", chapter_id)

            # Create personalization prompt
            background_info = f"Hardware background: {user.hardware_background or 'Not specified'}, Software background: {user.software_background or 'Not specified'}"

            prompt = f"""
            You are an educational content personalization assistant.
            Please adapt the following textbook chapter content to match the user's background and experience level.

            User Background:
            {background_info}

            Original Chapter Content:
            {chapter.content}

            Instructions:
            1. Adjust the complexity of explanations based on the user's background
            2. Include relevant examples that align with their experience
            3. Add appropriate depth to concepts based on their skill level
            4. Maintain the core educational objectives of the chapter
            5. Keep the same structure and key information

            Personalized Chapter Content:
            """

            # Call OpenAI API to generate personalized content
            response = self.openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an educational content personalization assistant. Adapt content to match the user's background while maintaining educational quality."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=2000,
                temperature=0.4
            )

            personalized_content = response.choices[0].message.content

            log_info(f"Successfully personalized chapter {chapter_id} for user {user_id}", "PersonalizationService")
            return personalized_content

        except Exception as e:
            log_error(e, "PersonalizationService.personalize_chapter_content")
            raise

    def get_user_recommendations(
        self,
        session: Session,
        user_id: str,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """Get personalized chapter recommendations for a user"""
        try:
            log_info(f"Getting recommendations for user {user_id}", "PersonalizationService")

            # Get user profile
            user = UserService.get_user_by_id(session, user_id)
            if not user:
                raise NotFoundError("User", user_id)

            # Get all chapters
            all_chapters = ChapterService.get_all_chapters(session)

            # Create recommendation prompt
            background_info = f"Hardware background: {user.hardware_background or 'Not specified'}, Software background: {user.software_background or 'Not specified'}"

            chapter_list = "\n".join([f"- {chapter.title} (Module: {chapter.module})" for chapter in all_chapters])

            prompt = f"""
            You are an educational content recommendation assistant.
            Based on the user's background, recommend the most relevant chapters from the textbook.

            User Background:
            {background_info}

            Available Chapters:
            {chapter_list}

            Please provide a ranked list of the top {limit} chapters that would be most beneficial for this user, with brief explanations for each recommendation.
            Format your response as a JSON array with objects containing 'chapter_id', 'title', and 'reason' fields.
            """

            # Call OpenAI API to generate recommendations
            response = self.openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an educational content recommendation assistant. Provide personalized chapter recommendations based on user background."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=500,
                temperature=0.3,
                response_format={"type": "json_object"}
            )

            # Parse the JSON response from OpenAI
            import json
            try:
                response_text = response.choices[0].message.content
                recommendations = json.loads(response_text)
            except json.JSONDecodeError:
                # If JSON parsing fails, return a fallback recommendation
                recommendations = []
                for i, chapter in enumerate(all_chapters[:limit]):
                    recommendations.append({
                        "chapter_id": chapter.id,
                        "title": chapter.title,
                        "reason": f"Recommended based on user's background in {user.hardware_background or user.software_background}"
                    })

            log_info(f"Generated {len(recommendations)} recommendations for user {user_id}", "PersonalizationService")
            return recommendations

        except Exception as e:
            log_error(e, "PersonalizationService.get_user_recommendations")
            raise

    def get_difficulty_adjustment(
        self,
        session: Session,
        user_id: str,
        chapter_id: str
    ) -> Dict[str, Any]:
        """Get difficulty adjustment recommendations for a specific user and chapter"""
        try:
            log_info(f"Getting difficulty adjustment for user {user_id}, chapter {chapter_id}", "PersonalizationService")

            # Get user and chapter
            user = UserService.get_user_by_id(session, user_id)
            chapter = ChapterService.get_chapter_by_id(session, chapter_id)

            if not user:
                raise NotFoundError("User", user_id)
            if not chapter:
                raise NotFoundError("Chapter", chapter_id)

            # Analyze user background to determine appropriate complexity
            difficulty_level = "intermediate"  # default

            if user.hardware_background and "expert" in user.hardware_background.lower():
                difficulty_level = "advanced"
            elif user.software_background and "beginner" in user.software_background.lower():
                difficulty_level = "beginner"

            # Create adjustment recommendations
            adjustments = {
                "difficulty_level": difficulty_level,
                "content_adjustments": [],
                "example_recommendations": [],
                "additional_resources": []
            }

            # Add specific recommendations based on difficulty level
            if difficulty_level == "beginner":
                adjustments["content_adjustments"].append("Add more foundational explanations")
                adjustments["content_adjustments"].append("Include more visual examples")
                adjustments["example_recommendations"].append("Add step-by-step tutorials")
            elif difficulty_level == "advanced":
                adjustments["content_adjustments"].append("Include more technical depth")
                adjustments["content_adjustments"].append("Add advanced concepts and applications")
                adjustments["example_recommendations"].append("Include cutting-edge research examples")

            log_info(f"Generated difficulty adjustment for user {user_id}, chapter {chapter_id}", "PersonalizationService")
            return adjustments

        except Exception as e:
            log_error(e, "PersonalizationService.get_difficulty_adjustment")
            raise