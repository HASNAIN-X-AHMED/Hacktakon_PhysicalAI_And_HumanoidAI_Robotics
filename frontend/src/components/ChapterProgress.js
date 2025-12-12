import React, { useState, useEffect } from 'react';
import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

const ChapterProgress = () => {
  const location = useLocation();
  const { siteConfig } = useDocusaurusContext();
  const [progress, setProgress] = useState(0);
  const [completedChapters, setCompletedChapters] = useState(new Set());
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());

  // Define the textbook structure
  const textbookStructure = [
    { id: 'intro', title: 'Introduction to Physical AI', path: '/docs/intro' },
    { id: 'ros2-intro', title: 'ROS 2 Fundamentals', path: '/docs/ros2/intro' },
    { id: 'gazebo-intro', title: 'Gazebo Simulation', path: '/docs/gazebo/intro' },
    { id: 'unity-intro', title: 'Unity Visualization', path: '/docs/unity/intro' },
    { id: 'isaac-intro', title: 'Isaac Sim + Isaac ROS', path: '/docs/isaac/intro' },
    { id: 'vla-intro', title: 'VLA Systems', path: '/docs/vla/intro' },
    { id: 'humanoid-kinematics', title: 'Humanoid Kinematics & Dynamics', path: '/docs/humanoids/kinematics' },
    { id: 'conversational-intro', title: 'Conversational Robotics', path: '/docs/conversational/intro' },
    { id: 'capstone-intro', title: 'Capstone: Autonomous Humanoid Robot', path: '/docs/capstone/intro' }
  ];

  // Track time spent on current page
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Calculate progress when location changes
  useEffect(() => {
    const currentChapterIndex = textbookStructure.findIndex(chapter =>
      location.pathname.includes(chapter.path)
    );

    if (currentChapterIndex >= 0) {
      // Update start time for new chapter
      setStartTime(Date.now());

      // Calculate overall progress
      const overallProgress = ((currentChapterIndex + 1) / textbookStructure.length) * 100;
      setProgress(overallProgress);

      // Mark current chapter as started
      setCompletedChapters(prev => new Set(prev).add(textbookStructure[currentChapterIndex].id));
    }
  }, [location.pathname]);

  // Simulate sending progress to backend (in a real implementation)
  useEffect(() => {
    if (timeSpent > 0) {
      // In a real implementation, this would send data to the backend
      // For example: apiService.updateUserProgress(chapterId, timeSpent, progress);
      console.log(`Progress update: Chapter time ${timeSpent}s, Overall progress ${progress}%`);
    }
  }, [timeSpent, progress]);

  // Calculate time in current chapter
  const currentTimeInChapter = Math.floor((Date.now() - startTime) / 1000);

  // Format time for display
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`;
    } else if (mins > 0) {
      return `${mins}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <div className="chapter-progress-container">
      <div className="progress-overview">
        <div className="progress-info">
          <h3>Learning Progress</h3>
          <p>Overall Course Progress: <strong>{progress.toFixed(1)}%</strong></p>
          <p>Chapters Completed: <strong>{completedChapters.size}/{textbookStructure.length}</strong></p>
          <p>Time in Current Chapter: <strong>{formatTime(currentTimeInChapter)}</strong></p>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-labels">
            <span>Start</span>
            <span>End</span>
          </div>
        </div>
      </div>

      <div className="chapter-status">
        <h4>Chapter Status</h4>
        <ul className="chapter-list">
          {textbookStructure.map((chapter, index) => (
            <li
              key={chapter.id}
              className={`chapter-item ${
                location.pathname.includes(chapter.path) ? 'current' :
                completedChapters.has(chapter.id) ? 'completed' : 'pending'
              }`}
            >
              <span className="chapter-index">{index + 1}.</span>
              <span className="chapter-title">{chapter.title}</span>
              <span className="chapter-status-indicator">
                {location.pathname.includes(chapter.path) ? (
                  <span className="current-indicator">CURRENT</span>
                ) : completedChapters.has(chapter.id) ? (
                  <span className="completed-indicator">✓</span>
                ) : (
                  <span className="pending-indicator">○</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .chapter-progress-container {
          margin: 2rem 0;
          padding: 1.5rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background-color: #fafafa;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        }

        .progress-overview {
          margin-bottom: 1.5rem;
        }

        .progress-info {
          margin-bottom: 1rem;
        }

        .progress-info h3 {
          margin: 0 0 0.75rem 0;
          color: #333;
        }

        .progress-info p {
          margin: 0.25rem 0;
          color: #555;
        }

        .progress-bar-container {
          margin-top: 1rem;
        }

        .progress-bar {
          height: 20px;
          background-color: #e0e0e0;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #4f6fef, #3a56d4);
          transition: width 0.3s ease;
        }

        .progress-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: #666;
        }

        .chapter-status h4 {
          margin: 0 0 1rem 0;
          color: #333;
        }

        .chapter-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .chapter-item {
          display: flex;
          align-items: center;
          padding: 0.75rem;
          margin-bottom: 0.5rem;
          border-radius: 6px;
          background-color: white;
          border: 1px solid #e0e0e0;
        }

        .chapter-item.current {
          border-color: #4f6fef;
          background-color: #f0f4ff;
        }

        .chapter-item.completed {
          background-color: #f0fff4;
        }

        .chapter-index {
          font-weight: bold;
          color: #4f6fef;
          margin-right: 0.75rem;
          min-width: 2rem;
        }

        .chapter-title {
          flex: 1;
          color: #333;
        }

        .chapter-status-indicator {
          margin-left: auto;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: bold;
        }

        .current-indicator {
          background-color: #4f6fef;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
        }

        .completed-indicator {
          color: #28a745;
        }

        .pending-indicator {
          color: #6c757d;
        }

        @media (max-width: 768px) {
          .chapter-progress-container {
            padding: 1rem;
          }

          .progress-bar-container {
            margin-top: 1rem;
          }

          .chapter-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }

          .chapter-status-indicator {
            align-self: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default ChapterProgress;