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
  // Manual sidebar for the AI-Native Robotics Textbook
  textbookSidebar: [
    {
      type: 'category',
      label: 'Introduction',
      items: ['intro'],
      link: {
        type: 'doc',
        id: 'intro',
      },
    },
    {
      type: 'category',
      label: 'ROS 2 Fundamentals',
      items: ['ros2/intro'],
      link: {
        type: 'doc',
        id: 'ros2/intro',
      },
    },
    {
      type: 'category',
      label: 'Gazebo Simulation',
      items: ['gazebo/intro'],
      link: {
        type: 'doc',
        id: 'gazebo/intro',
      },
    },
    {
      type: 'category',
      label: 'Unity Visualization',
      items: ['unity/intro'],
      link: {
        type: 'doc',
        id: 'unity/intro',
      },
    },
    {
      type: 'category',
      label: 'Isaac Sim + Isaac ROS',
      items: ['isaac/intro'],
      link: {
        type: 'doc',
        id: 'isaac/intro',
      },
    },
    {
      type: 'category',
      label: 'VLA Systems',
      items: ['vla/intro'],
      link: {
        type: 'doc',
        id: 'vla/intro',
      },
    },
    {
      type: 'category',
      label: 'Humanoid Kinematics & Dynamics',
      items: ['humanoids/kinematics'],
      link: {
        type: 'doc',
        id: 'humanoids/kinematics',
      },
    },
    {
      type: 'category',
      label: 'Conversational Robotics',
      items: ['conversational/intro'],
      link: {
        type: 'doc',
        id: 'conversational/intro',
      },
    },
    {
      type: 'category',
      label: 'Capstone: Autonomous Humanoid Robot',
      items: ['capstone/intro'],
      link: {
        type: 'doc',
        id: 'capstone/intro',
      },
    },
  ],
};

export default sidebars;
