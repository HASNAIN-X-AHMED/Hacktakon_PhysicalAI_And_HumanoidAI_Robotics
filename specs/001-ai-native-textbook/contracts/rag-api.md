# API Contracts: AI-Native Robotics Textbook Platform

**Feature**: 001-ai-native-textbook
**Date**: 2025-12-12

## RAG Query Endpoint

### POST /api/rag/query
**Purpose**: Submit a query to the RAG system and receive a response based on textbook content

#### Request
- **Content-Type**: `application/json`
- **Body**:
  ```json
  {
    "query": "string (user's question about textbook content)",
    "user_id": "string (optional, user identifier)"
  }
  ```

#### Response
- **200 OK**
  ```json
  {
    "response": "string (answer based on textbook content)",
    "sources": ["string (list of chapter IDs used)"],
    "query_id": "string (unique query identifier)"
  }
  ```

- **400 Bad Request**
  ```json
  {
    "error": "string (error message)"
  }
  ```

## User Profile Endpoints

### GET /api/user/profile
**Purpose**: Retrieve user profile information

#### Response
- **200 OK**
  ```json
  {
    "id": "string",
    "email": "string",
    "name": "string",
    "hardware_background": "string",
    "software_background": "string"
  }
  ```

### POST /api/user/profile
**Purpose**: Create or update user profile information

#### Request
- **Content-Type**: `application/json`
- **Body**:
  ```json
  {
    "name": "string",
    "hardware_background": "string",
    "software_background": "string"
  }
  ```

#### Response
- **200 OK**
  ```json
  {
    "id": "string",
    "email": "string",
    "name": "string",
    "hardware_background": "string",
    "software_background": "string"
  }
  ```

## Chapter Endpoints

### GET /api/chapters
**Purpose**: Retrieve list of all textbook chapters

#### Response
- **200 OK**
  ```json
  [
    {
      "id": "string",
      "title": "string",
      "module": "string",
      "order": "integer"
    }
  ]
  ```

### GET /api/chapters/{chapter_id}
**Purpose**: Retrieve specific chapter content

#### Response
- **200 OK**
  ```json
  {
    "id": "string",
    "title": "string",
    "content": "string (Markdown content)",
    "module": "string",
    "order": "integer"
  }
  ```

### GET /api/chapters/{chapter_id}/translate
**Purpose**: Retrieve chapter content in Urdu translation

#### Response
- **200 OK**
  ```json
  {
    "id": "string",
    "title_ur": "string (Urdu title)",
    "content_ur": "string (Urdu content)"
  }
  ```