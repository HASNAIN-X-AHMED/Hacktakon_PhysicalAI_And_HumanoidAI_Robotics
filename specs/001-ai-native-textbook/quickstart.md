# Quickstart Guide: AI-Native Robotics Textbook Platform

**Feature**: 001-ai-native-textbook
**Date**: 2025-12-12

## Development Setup

### Prerequisites
- Node.js 18+ (for Docusaurus frontend)
- Python 3.11+ (for FastAPI backend)
- Git
- npm or yarn

### Initial Setup
1. Clone the repository
2. Install frontend dependencies: `cd frontend && npm install`
3. Install backend dependencies: `cd backend && pip install -r requirements.txt`
4. Set up environment variables (see .env.example)

### Running the Application
1. Start the backend: `cd backend && python src/main.py`
2. Start the frontend: `cd frontend && npm start`
3. Access the application at http://localhost:3000

## Key Components

### Frontend (Docusaurus)
- Located in `frontend/` directory
- Textbook content in `frontend/docs/`
- Custom components in `frontend/src/components/`
- Configuration in `docusaurus.config.js`

### Backend (FastAPI)
- Located in `backend/` directory
- API endpoints in `backend/src/api/`
- Data models in `backend/src/models/`
- Business logic in `backend/src/services/`

## Testing
- Frontend tests: `npm test` in frontend directory
- Backend tests: `pytest` in backend directory
- Integration tests: `npm run test:integration`

## Deployment
- GitHub Actions workflow handles deployment to GitHub Pages
- Frontend builds automatically from main branch
- Backend API needs to be deployed separately (e.g., to Vercel, Railway, or similar)