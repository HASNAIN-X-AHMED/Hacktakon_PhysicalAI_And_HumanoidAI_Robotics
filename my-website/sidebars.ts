import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  // Manual sidebar for the Physical AI and Humanoid Robotics textbook
  textbookSidebar: [
    {
      type: 'category',
      label: 'Physical AI and Humanoid Robotics',
      collapsed: false,
      items: [
        'intro',
        {
          type: 'category',
          label: 'ROS 2 Fundamentals',
          items: [
            'ros2/intro',
          ],
        },
        {
          type: 'category',
          label: 'Gazebo Simulation',
          items: [
            'gazebo/intro',
          ],
        },
        {
          type: 'category',
          label: 'Unity Visualization',
          items: [
            'unity/intro',
          ],
        },
        {
          type: 'category',
          label: 'NVIDIA Isaac',
          items: [
            'isaac/intro',
          ],
        },
        {
          type: 'category',
          label: 'Vision-Language-Action (VLA) Systems',
          items: [
            'vla/intro',
          ],
        },
        {
          type: 'category',
          label: 'Humanoid Kinematics & Dynamics',
          items: [
            'humanoids/kinematics',
          ],
        },
        {
          type: 'category',
          label: 'Conversational Robotics',
          items: [
            'conversational/intro',
          ],
        },
        {
          type: 'category',
          label: 'Capstone: Autonomous Humanoid Robot',
          items: [
            'capstone/intro',
          ],
        },
      ],
    },
  ],
};

export default sidebars;
