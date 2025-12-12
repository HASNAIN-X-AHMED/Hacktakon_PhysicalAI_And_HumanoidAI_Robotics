---
id: 1
title: "Create Robotics Textbook Constitution"
stage: constitution
date_iso: 2025-12-12
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: master
user: user
command: /sp.constitution
labels: ["constitution", "robotics", "textbook", "docusaurus"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files_yaml:
  - ".specify/memory/constitution.md"
  - "history/prompts/constitution/1-create-robotics-textbook-constitution.constitution.prompt.md"
tests_yaml: []
---

# Create Robotics Textbook Constitution

## Prompt Text

```
Core Principles:
- Build a fully AI-native textbook using Docusaurus and deploy it on GitHub Pages without errors.
- Maintain accuracy, technical correctness, and source verifiability for robotics, simulation, ROS 2, and AI systems.
- Ensure content clarity for university students, early engineers, and robotics hobbyists.
- Prioritize reproducibility: every technical claim or requirement must be testable or demonstrable.
- Use structured terminology for robotics frameworks: ROS 2, Gazebo, NVIDIA Isaac, Unity, VSLAM, VLA, and LLM-based cognitive planning.
- Writing level: Undergraduate–Graduate hybrid (Flesch-Kincaid 11–14).

Quality Standards:
- All code examples tested (Python/ROS 2).
- All robotics workflows validated against real or simulated pipelines.
- All chapters consistent in style, terminology, and formatting.
- RAG system must be able to answer book-specific questions accurately.

Citation + Academic Standards:
- Cite reliable technical documentation, academic papers, and robotics research publications.
- Use APA-style citations.

Output Format:
- Docusaurus Markdown.
- GitHub Pages compatible structure.
- Components for ChatKit, RAG backend, and personalization features.

Success Criteria:
- Docusaurus site builds successfully on first attempt.
- GitHub Pages deployment fully functional.
- RAG chatbot embedded and answering book-based questions.
- Optional bonuses implemented (Auth, Personalization, Urdu Translation).
```

## Response Text

Created a comprehensive constitution document for the AI-native robotics textbook project, incorporating all specified principles, quality standards, citation requirements, output formats, and success criteria. The constitution establishes governance rules and versioning for the project.

## Outcome

The project constitution has been successfully created at `.specify/memory/constitution.md` with version 1.0.0, establishing the foundational principles for developing an AI-native robotics textbook using Docusaurus and deploying on GitHub Pages.