import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

const UserProfile = ({ userId, userEmail }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    hardware_background: '',
    software_background: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Get user profile on component mount
  useEffect(() => {
    fetchUserProfile();
  }, [userEmail]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      if (userEmail) {
        const response = await apiService.getUserProfile(userEmail);
        setUserProfile(response.data);
        setFormData({
          name: response.data.name || '',
          hardware_background: response.data.hardware_background || '',
          software_background: response.data.software_background || ''
        });
      } else {
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // If no profile exists, show onboarding
      setShowOnboarding(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
    // Set form data to current profile data
    if (userProfile) {
      setFormData({
        name: userProfile.name || '',
        hardware_background: userProfile.hardware_background || '',
        software_background: userProfile.software_background || ''
      });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to current profile data
    if (userProfile) {
      setFormData({
        name: userProfile.name || '',
        hardware_background: userProfile.hardware_background || '',
        software_background: userProfile.software_background || ''
      });
    }
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);

      // Update user profile
      const response = await apiService.updateUserProfile({
        name: formData.name,
        hardware_background: formData.hardware_background,
        software_background: formData.software_background
      });

      setUserProfile(response.data);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving user profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (isLoading) {
    return <div className="user-profile-loading">Loading profile...</div>;
  }

  if (showOnboarding) {
    return (
      <div className="user-profile-container">
        <UserOnboarding onComplete={(profileData) => {
          setFormData(profileData);
          setShowOnboarding(false);
          setIsEditing(false);
          fetchUserProfile(); // Refresh the profile
        }} />
      </div>
    );
  }

  return (
    <div className="user-profile-container">
      <div className="user-profile-header">
        <h2>User Profile</h2>
        {!isEditing && (
          <button onClick={handleEditClick} className="edit-button">
            Edit Profile
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="user-profile-form">
          <div className="form-group">
            <label htmlFor="name">Full Name:</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="hardware_background">Hardware Background:</label>
            <select
              id="hardware_background"
              name="hardware_background"
              value={formData.hardware_background}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="">Select your hardware background</option>
              <option value="beginner">Beginner - Just starting out</option>
              <option value="intermediate">Intermediate - Some experience</option>
              <option value="advanced">Advanced - Experienced maker/hacker</option>
              <option value="expert">Expert - Professional engineer</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="software_background">Software Background:</label>
            <select
              id="software_background"
              name="software_background"
              value={formData.software_background}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="">Select your software background</option>
              <option value="beginner">Beginner - Basic programming</option>
              <option value="intermediate">Intermediate - Some robotics experience</option>
              <option value="advanced">Advanced - ROS experience</option>
              <option value="expert">Expert - Professional developer</option>
            </select>
          </div>

          <div className="form-actions">
            <button onClick={handleCancel} className="cancel-button">
              Cancel
            </button>
            <button onClick={handleSave} className="save-button" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : (
        <div className="user-profile-display">
          <div className="profile-field">
            <strong>Name:</strong> {userProfile?.name || 'Not set'}
          </div>
          <div className="profile-field">
            <strong>Hardware Background:</strong> {userProfile?.hardware_background || 'Not set'}
          </div>
          <div className="profile-field">
            <strong>Software Background:</strong> {userProfile?.software_background || 'Not set'}
          </div>
          <div className="profile-field">
            <strong>Email:</strong> {userProfile?.email || 'Not available'}
          </div>
          <div className="profile-field">
            <strong>Member Since:</strong> {userProfile?.created_at ? new Date(userProfile.created_at).toLocaleDateString() : 'Unknown'}
          </div>
        </div>
      )}

      <style jsx>{`
        .user-profile-container {
          max-width: 600px;
          margin: 2rem auto;
          padding: 1.5rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background-color: #fafafa;
        }

        .user-profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e0e0e0;
        }

        .user-profile-header h2 {
          margin: 0;
          color: #333;
        }

        .edit-button {
          padding: 0.5rem 1rem;
          border: 1px solid #4f6fef;
          border-radius: 6px;
          background-color: white;
          color: #4f6fef;
          cursor: pointer;
          font-weight: 500;
        }

        .edit-button:hover {
          background-color: #4f6fef;
          color: white;
        }

        .user-profile-form {
          margin-top: 1rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #333;
        }

        .form-input, .form-select {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 1rem;
          box-sizing: border-box;
        }

        .form-input:focus, .form-select:focus {
          outline: none;
          border-color: #4f6fef;
          box-shadow: 0 0 0 2px rgba(79, 111, 239, 0.2);
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .cancel-button, .save-button {
          padding: 0.75rem 1.5rem;
          border: 1px solid #6c757d;
          border-radius: 6px;
          font-weight: 500;
          cursor: pointer;
          font-size: 1rem;
        }

        .cancel-button {
          background-color: white;
          color: #6c757d;
        }

        .cancel-button:hover {
          background-color: #6c757d;
          color: white;
        }

        .save-button {
          background-color: #4f6fef;
          color: white;
          border-color: #4f6fef;
        }

        .save-button:hover:not(:disabled) {
          background-color: #3a56e4;
          border-color: #3a56e4;
        }

        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .user-profile-display {
          margin-top: 1rem;
        }

        .profile-field {
          margin-bottom: 1rem;
          padding: 0.75rem 0;
          border-bottom: 1px solid #eee;
        }

        .profile-field:last-child {
          border-bottom: none;
        }

        .user-profile-loading {
          text-align: center;
          padding: 2rem;
          color: #666;
        }
      `}</style>
    </div>
  );
};

// User Onboarding Component (reusable)
const UserOnboarding = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    hardware_background: '',
    software_background: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete(formData);
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="onboarding-container">
      <h3>Tell us about yourself</h3>
      <p>Help us personalize your learning experience</p>

      <form onSubmit={handleSubmit} className="onboarding-form">
        {step === 1 && (
          <div className="step">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
        )}

        {step === 2 && (
          <div className="step">
            <label htmlFor="hardware_background">Hardware Background</label>
            <select
              id="hardware_background"
              name="hardware_background"
              value={formData.hardware_background}
              onChange={handleInputChange}
            >
              <option value="">Select your hardware background</option>
              <option value="beginner">Beginner - Just starting out</option>
              <option value="intermediate">Intermediate - Some experience</option>
              <option value="advanced">Advanced - Experienced maker/hacker</option>
              <option value="expert">Expert - Professional engineer</option>
            </select>
          </div>
        )}

        {step === 3 && (
          <div className="step">
            <label htmlFor="software_background">Software Background</label>
            <select
              id="software_background"
              name="software_background"
              value={formData.software_background}
              onChange={handleInputChange}
            >
              <option value="">Select your software background</option>
              <option value="beginner">Beginner - Basic programming</option>
              <option value="intermediate">Intermediate - Some robotics experience</option>
              <option value="advanced">Advanced - ROS experience</option>
              <option value="expert">Expert - Professional developer</option>
            </select>
          </div>
        )}

        <div className="form-navigation">
          <button type="button" onClick={prevStep} disabled={step === 1}>
            Previous
          </button>
          {step < 3 ? (
            <button type="button" onClick={nextStep}>
              Next
            </button>
          ) : (
            <button type="submit">
              Complete Profile
            </button>
          )}
        </div>

        <div className="progress-indicator">
          Step {step} of 3
        </div>
      </form>

      <style jsx>{`
        .onboarding-container {
          margin-bottom: 1.5rem;
          padding: 1.5rem;
          border: 1px solid #4f6fef;
          border-radius: 8px;
          background-color: white;
        }

        .onboarding-container h3 {
          margin-top: 0;
          color: #4f6fef;
        }

        .onboarding-form {
          margin-top: 1rem;
        }

        .step {
          margin-bottom: 1.5rem;
        }

        .step label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .step input, .step select {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
        }

        .form-navigation {
          display: flex;
          justify-content: space-between;
          margin-top: 1.5rem;
        }

        .form-navigation button {
          padding: 0.5rem 1rem;
          border: 1px solid #4f6fef;
          border-radius: 6px;
          background-color: white;
          color: #4f6fef;
          cursor: pointer;
          font-weight: 500;
        }

        .form-navigation button:hover:not(:disabled) {
          background-color: #4f6fef;
          color: white;
        }

        .form-navigation button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .progress-indicator {
          text-align: center;
          margin-top: 1rem;
          color: #666;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default UserProfile;
export { UserOnboarding }; // Export the onboarding component for reuse