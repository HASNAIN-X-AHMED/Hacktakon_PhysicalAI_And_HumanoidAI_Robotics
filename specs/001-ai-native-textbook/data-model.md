# Data Model: AI-Native Robotics Textbook Platform

**Feature**: 001-ai-native-textbook
**Date**: 2025-12-12
**Input**: Feature specification and implementation plan

## Entities

### User
- **Purpose**: Store user information and preferences
- **Attributes**:
  - id: string (unique identifier)
  - email: string (user email for authentication)
  - name: string (user's full name)
  - hardware_background: string (user's hardware experience level)
  - software_background: string (user's software experience level)
  - created_at: datetime (account creation timestamp)
  - updated_at: datetime (last update timestamp)

### Chapter
- **Purpose**: Represent individual textbook chapters
- **Attributes**:
  - id: string (unique identifier)
  - title: string (chapter title)
  - content: text (chapter content in Markdown format)
  - content_ur: text (Urdu translation of content)
  - module: string (module category: ROS2, Gazebo, Isaac, etc.)
  - order: integer (chapter sequence number)
  - created_at: datetime (creation timestamp)
  - updated_at: datetime (last update timestamp)

### RAGQuery
- **Purpose**: Store user queries to the RAG system
- **Attributes**:
  - id: string (unique identifier)
  - user_id: string (foreign key to User)
  - query_text: text (user's original query)
  - response_text: text (RAG system's response)
  - source_chapters: array (list of chapters used for response)
  - created_at: datetime (query timestamp)

### UserProgress
- **Purpose**: Track user progress through textbook chapters
- **Attributes**:
  - user_id: string (foreign key to User)
  - chapter_id: string (foreign key to Chapter)
  - completed: boolean (whether chapter is completed)
  - last_accessed: datetime (last time user accessed chapter)
  - time_spent: integer (time spent in seconds)

### Metadata
- **Purpose**: Store system metadata and logs
- **Attributes**:
  - id: string (unique identifier)
  - key: string (metadata key)
  - value: text (metadata value)
  - created_at: datetime (timestamp)
  - updated_at: datetime (last update)

## Relationships

- User has many RAGQuery (one-to-many)
- User has many UserProgress (one-to-many)
- Chapter has many UserProgress (one-to-many)
- Chapter can be referenced by many RAGQuery (many-to-many through source_chapters)

## Constraints

- User email must be unique
- Chapter order must be unique within a module
- UserProgress must have unique user_id + chapter_id combination
- Content must follow Docusaurus Markdown guidelines