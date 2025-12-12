import React, { useState, useEffect } from 'react';
import { useLocation } from '@docusaurus/router';
import { apiService } from '../services/api';
import { UserOnboarding } from './UserProfile'; // Import the onboarding component from UserProfile

const ChapterPersonalization = ({ chapterId, chapterTitle }) => {
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [originalContent, setOriginalContent] = useState('');
  const [currentContent, setCurrentContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [progressInterval, setProgressInterval] = useState(null);

  // Get current location to potentially extract chapter ID
  const location = useLocation();

  // Get user profile on component mount
  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Track time spent on the chapter
  useEffect(() => {
    if (userProfile && chapterId) {
      // Start tracking time when component mounts
      const interval = setInterval(() => {
        setTimeSpent(prevTime => prevTime + 1);
      }, 1000); // Update every second

      setProgressInterval(interval);

      // Cleanup function
      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    }

    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, [userProfile, chapterId]);

  // Save progress when component unmounts or user changes
  useEffect(() => {
    return () => {
      if (userProfile && chapterId && timeSpent > 0) {
        saveProgress();
      }
    };
  }, [userProfile, chapterId, timeSpent]);

  const fetchUserProfile = async () => {
    try {
      const email = localStorage.getItem('user_email');
      if (email) {
        const response = await apiService.getUserProfile();
        setUserProfile(response.data);
      } else {
        // No profile exists, show onboarding
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setShowOnboarding(true); // Show onboarding if no profile
    }
  };

  const saveProgress = async () => {
    if (!userProfile || !chapterId || timeSpent <= 0) return;

    try {
      // Calculate progress percentage based on time spent
      // This is a simple calculation - in a real app, you might track scroll position or content engagement
      const progressPercentage = Math.min(100, Math.floor((timeSpent / 300) * 100)); // Assume 5 minutes = 100% for simple calculation

      await apiService.updateUserProgress(userProfile.id, chapterId, {
        progress_percentage: progressPercentage,
        time_spent: timeSpent,
        personalization_used: isPersonalized
      });
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handlePersonalizeClick = async () => {
    if (!userProfile) {
      setShowOnboarding(true);
      return;
    }

    setIsLoading(true);

    try {
      // Call the personalization API
      const response = await apiService.personalizeChapter(chapterId, userProfile.id);

      // Store original content if not already stored
      if (!originalContent) {
        setOriginalContent(document.querySelector('.markdown')?.innerHTML || '');
      }

      // Update with personalized content
      setCurrentContent(response.data.personalized_content);
      setIsPersonalized(true);

      // Track that personalization was used
      try {
        await apiService.trackPersonalizationUsage(userProfile.id, chapterId);
      } catch (trackError) {
        console.error('Error tracking personalization usage:', trackError);
        // Don't fail the personalization if tracking fails
      }
    } catch (error) {
      console.error('Error personalizing chapter:', error);
      alert('Failed to personalize chapter. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentContent(originalContent);
    setIsPersonalized(false);
  };

  const handleOnboardingComplete = async (profileData) => {
    try {
      const response = await apiService.updateUserProfile(profileData);
      setUserProfile(response.data);
      setShowOnboarding(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    }
  };

  return (
    <div className="chapter-personalization-container">
      {showOnboarding && (
        <UserOnboarding onComplete={handleOnboardingComplete} />
      )}

      <div className="personalization-controls">
        <button
          onClick={handlePersonalizeClick}
          disabled={isLoading || !userProfile}
          className="personalize-button"
        >
          {isLoading ? 'Adapting...' : 'Adapt this chapter for me'}
        </button>

        {isPersonalized && (
          <button
            onClick={handleReset}
            className="reset-button"
          >
            Reset to Original
          </button>
        )}
      </div>

      {userProfile && (
        <div className="user-profile-summary">
          <p>Your profile: {userProfile.hardware_background || 'Hardware background not set'}, {userProfile.software_background || 'Software background not set'}</p>
          <button onClick={() => setShowOnboarding(true)} className="edit-profile-button">
            Edit Profile
          </button>
        </div>
      )}

      <style jsx>{`
        .chapter-personalization-container {
          margin: 1.5rem 0;
          padding: 1.5rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background-color: #fafafa;
        }

        .personalization-controls {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .personalize-button, .reset-button, .edit-profile-button {
          padding: 0.5rem 1rem;
          border: 1px solid #4f6fef;
          border-radius: 6px;
          background-color: white;
          color: #4f6fef;
          cursor: pointer;
          font-weight: 500;
        }

        .personalize-button:hover:not(:disabled),
        .reset-button:hover,
        .edit-profile-button:hover {
          background-color: #4f6fef;
          color: white;
        }

        .personalize-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .user-profile-summary {
          font-size: 0.9rem;
          color: #555;
          padding-top: 1rem;
          border-top: 1px solid #e0e0e0;
        }

        .user-profile-summary p {
          margin: 0 0 0.5rem 0;
        }

        .edit-profile-button {
          background-color: #6c757d;
          color: white;
          border-color: #6c757d;
          font-size: 0.8rem;
          padding: 0.25rem 0.5rem;
        }

        .edit-profile-button:hover {
          background-color: #5a6268;
          border-color: #545b62;
        }
      `}</style>
    </div>
  );
};

export default ChapterPersonalization;