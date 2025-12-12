import React, { useState, useEffect } from 'react';
import { useLocation, useHistory, Link } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';

const ChapterNav = () => {
  const location = useLocation();
  const history = useHistory();
  const { siteConfig } = useDocusaurusContext();

  // Define the textbook structure
  const textbookStructure = [
    {
      id: 'intro',
      title: 'Introduction to Physical AI',
      path: '/docs/intro',
      module: 'Introduction'
    },
    {
      id: 'ros2-intro',
      title: 'ROS 2 Fundamentals',
      path: '/docs/ros2/intro',
      module: 'ROS 2'
    },
    {
      id: 'gazebo-intro',
      title: 'Gazebo Simulation',
      path: '/docs/gazebo/intro',
      module: 'Gazebo'
    },
    {
      id: 'unity-intro',
      title: 'Unity Visualization',
      path: '/docs/unity/intro',
      module: 'Unity'
    },
    {
      id: 'isaac-intro',
      title: 'Isaac Sim + Isaac ROS',
      path: '/docs/isaac/intro',
      module: 'Isaac'
    },
    {
      id: 'vla-intro',
      title: 'VLA Systems',
      path: '/docs/vla/intro',
      module: 'VLA'
    },
    {
      id: 'humanoid-kinematics',
      title: 'Humanoid Kinematics & Dynamics',
      path: '/docs/humanoids/kinematics',
      module: 'Humanoids'
    },
    {
      id: 'conversational-intro',
      title: 'Conversational Robotics',
      path: '/docs/conversational/intro',
      module: 'Conversational'
    },
    {
      id: 'capstone-intro',
      title: 'Capstone: Autonomous Humanoid Robot',
      path: '/docs/capstone/intro',
      module: 'Capstone'
    }
  ];

  const [currentChapterIndex, setCurrentChapterIndex] = useState(-1);
  const [progress, setProgress] = useState({});

  // Find current chapter index based on path
  useEffect(() => {
    const currentIndex = textbookStructure.findIndex(chapter =>
      location.pathname.includes(chapter.path)
    );
    setCurrentChapterIndex(currentIndex);
  }, [location.pathname]);

  // Get previous and next chapters
  const prevChapter = currentChapterIndex > 0 ? textbookStructure[currentChapterIndex - 1] : null;
  const nextChapter = currentChapterIndex < textbookStructure.length - 1 ? textbookStructure[currentChapterIndex + 1] : null;

  // Navigation handlers
  const goToPrevChapter = () => {
    if (prevChapter) {
      history.push(prevChapter.path);
    }
  };

  const goToNextChapter = () => {
    if (nextChapter) {
      history.push(nextChapter.path);
    }
  };

  return (
    <div className="chapter-nav-container">
      <div className="chapter-progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${((currentChapterIndex + 1) / textbookStructure.length) * 100}%` }}
        ></div>
      </div>

      <div className="chapter-nav">
        <div className="nav-buttons">
          <button
            className={`nav-button prev ${!prevChapter ? 'disabled' : ''}`}
            onClick={goToPrevChapter}
            disabled={!prevChapter}
          >
            ← Previous
          </button>

          <div className="chapter-info">
            <div className="chapter-title">
              {currentChapterIndex >= 0 ? textbookStructure[currentChapterIndex].title : 'Loading...'}
            </div>
            <div className="chapter-position">
              Chapter {currentChapterIndex + 1} of {textbookStructure.length}
            </div>
          </div>

          <button
            className={`nav-button next ${!nextChapter ? 'disabled' : ''}`}
            onClick={goToNextChapter}
            disabled={!nextChapter}
          >
            Next →
          </button>
        </div>

        <div className="chapter-list">
          <h3>Textbook Contents</h3>
          <ul>
            {textbookStructure.map((chapter, index) => (
              <li
                key={chapter.id}
                className={`chapter-item ${index === currentChapterIndex ? 'current' : ''}`}
              >
                <Link
                  to={chapter.path}
                  className={index === currentChapterIndex ? 'active' : ''}
                >
                  <span className="chapter-number">{index + 1}.</span>
                  <span className="chapter-title">{chapter.title}</span>
                  <span className="chapter-module">({chapter.module})</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style jsx>{`
        .chapter-nav-container {
          margin: 2rem 0;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          background-color: #fafafa;
        }

        .chapter-progress-bar {
          height: 8px;
          background-color: #e0e0e0;
          border-radius: 4px;
          margin-bottom: 1.5rem;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #4f6fef, #3a56d4);
          transition: width 0.3s ease;
        }

        .chapter-nav {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .nav-buttons {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .chapter-info {
          flex: 1;
          text-align: center;
        }

        .chapter-title {
          font-weight: bold;
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
        }

        .chapter-position {
          color: #666;
          font-size: 0.9rem;
        }

        .nav-button {
          padding: 0.75rem 1.5rem;
          border: 1px solid #4f6fef;
          border-radius: 6px;
          background-color: white;
          color: #4f6fef;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .nav-button:hover:not(.disabled) {
          background-color: #4f6fef;
          color: white;
        }

        .nav-button.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .chapter-list h3 {
          margin: 0 0 1rem 0;
          color: #333;
        }

        .chapter-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .chapter-item {
          margin-bottom: 0.5rem;
        }

        .chapter-item a {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          text-decoration: none;
          color: #333;
          border-radius: 6px;
          transition: background-color 0.2s ease;
        }

        .chapter-item a:hover {
          background-color: #eef2ff;
        }

        .chapter-item.current a {
          background-color: #eef2ff;
          border-left: 3px solid #4f6fef;
        }

        .chapter-number {
          font-weight: bold;
          color: #4f6fef;
          min-width: 2rem;
        }

        .chapter-module {
          margin-left: auto;
          color: #666;
          font-size: 0.85rem;
        }

        @media (max-width: 768px) {
          .nav-buttons {
            flex-direction: column;
            gap: 1rem;
          }

          .chapter-item a {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }

          .chapter-module {
            margin-left: 0;
            align-self: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default ChapterNav;