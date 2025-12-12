---
description: "Task list for AI-Native Robotics Textbook Platform implementation"
---

# Tasks: AI-Native Robotics Textbook Platform

**Input**: Design documents from `/specs/001-ai-native-textbook/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create Docusaurus v3 project structure in frontend/ directory
- [x] T002 Initialize GitHub repository with proper .gitignore for Python and Node.js
- [x] T003 [P] Configure GitHub Pages workflow in .github/workflows/deploy.yml
- [x] T004 [P] Create backend FastAPI project structure in backend/ directory
- [x] T005 [P] Set up requirements.txt with FastAPI, OpenAI, Neon, Qdrant dependencies
- [x] T006 [P] Set up package.json with Docusaurus and ChatKit dependencies

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Setup database schema and migrations framework for Neon PostgreSQL
- [ ] T008 [P] Implement authentication framework with Better-Auth
- [x] T009 [P] Setup FastAPI routing and middleware structure
- [x] T010 Create base models/entities that all stories depend on in backend/src/models/
- [x] T011 Configure error handling and logging infrastructure in backend/src/
- [x] T012 Setup environment configuration management in backend/.env.example
- [x] T013 [P] Configure Qdrant Cloud connection for text embeddings
- [x] T014 [P] Create frontend API service layer to connect to backend
- [x] T015 Create basic Docusaurus configuration with required plugins

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Access Interactive Textbook Content (Priority: P1) 🎯 MVP

**Goal**: Provide students with access to a comprehensive AI-native textbook with 12-15 major chapters covering all essential robotics topics

**Independent Test**: Verify users can navigate through all 12-15 chapters, access module sections (ROS2, Gazebo, Isaac, VLA, Humanoids, Capstone), and read the content in a structured format that follows Docusaurus guidelines

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T016 [P] [US1] Integration test for textbook navigation in tests/integration/test_textbook_nav.py
- [ ] T017 [P] [US1] Contract test for chapter retrieval endpoint in tests/contract/test_chapters.py

### Implementation for User Story 1

- [x] T018 [P] [US1] Create Chapter model in backend/src/models/chapter.py
- [x] T019 [P] [US1] Create UserProgress model in backend/src/models/user_progress.py
- [x] T020 [US1] Implement ChapterService in backend/src/services/chapter_service.py (depends on T018)
- [x] T021 [US1] Implement Chapter API endpoints in backend/src/api/chapters.py
- [x] T022 [US1] Create Introduction to Physical AI chapter content in frontend/docs/intro.md
- [x] T023 [US1] Create ROS 2 Fundamentals chapter content in frontend/docs/ros2/intro.md
- [x] T024 [US1] Create Gazebo Simulation chapter content in frontend/docs/gazebo/intro.md
- [x] T025 [US1] Create Unity Visualization chapter content in frontend/docs/unity/intro.md
- [x] T026 [US1] Create Isaac Sim + Isaac ROS chapter content in frontend/docs/isaac/intro.md
- [x] T027 [US1] Create VLA Systems chapter content in frontend/docs/vla/intro.md
- [x] T028 [US1] Create Humanoid Kinematics & Dynamics chapter content in frontend/docs/humanoids/kinematics.md
- [x] T029 [US1] Create Conversational Robotics chapter content in frontend/docs/conversational/intro.md
- [x] T030 [US1] Create Capstone: Autonomous Humanoid Robot chapter content in frontend/docs/capstone/intro.md
- [x] T031 [US1] Add Python/ROS2 code snippets to chapter content
- [x] T032 [US1] Add diagrams and illustrations to chapter content
- [x] T033 [US1] Validate all chapter content follows Docusaurus guidelines
- [x] T034 [US1] Implement chapter navigation components in frontend/src/components/ChapterNav.js
- [x] T035 [US1] Add chapter progress tracking in frontend/src/components/ChapterProgress.js

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Query Textbook Content via RAG Chatbot (Priority: P2)

**Goal**: Enable students and educators to ask questions about textbook content and receive accurate answers based only on the textbook material

**Independent Test**: Verify users can input queries, the system processes them against the textbook content, and returns answers that are sourced only from the provided text

### Tests for User Story 2 (OPTIONAL - only if tests requested) ⚠️

- [ ] T036 [P] [US2] Contract test for RAG query endpoint in tests/contract/test_rag.py
- [ ] T037 [P] [US2] Integration test for RAG functionality in tests/integration/test_rag_flow.py

### Implementation for User Story 2

- [x] T038 [P] [US2] Create RAGQuery model in backend/src/models/rag_query.py
- [x] T039 [P] [US2] Create metadata model in backend/src/models/metadata.py
- [x] T040 [US2] Implement RAGQueryService in backend/src/services/rag_service.py (depends on T038)
- [x] T041 [US2] Implement RAG embedding service using OpenAI in backend/src/services/embedding_service.py
- [x] T042 [US2] Implement RAG query API endpoint in backend/src/api/rag.py
- [x] T043 [US2] Create RAG chat widget component in frontend/src/components/ChatWidget.js
- [x] T044 [US2] Implement API integration for chat widget in frontend/src/services/chatService.js
- [x] T045 [US2] Create sidebar chat integration in frontend/src/components/SidebarChat.js
- [x] T046 [US2] Add floating chat button component in frontend/src/components/FloatingChat.js
- [x] T047 [US2] Implement content upload/selection functionality for RAG system
- [x] T048 [US2] Connect RAG system to textbook content for querying
- [x] T049 [US2] Add source citation functionality to RAG responses

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Personalized Learning Experience (Priority: P3)

**Goal**: Allow users to customize the textbook content based on their hardware/software background for a personalized learning experience

**Independent Test**: Verify users can set their background preferences during signup and receive content recommendations or customizations based on those preferences

### Tests for User Story 3 (OPTIONAL - only if tests requested) ⚠️

- [ ] T050 [P] [US3] Contract test for user profile endpoint in tests/contract/test_user_profile.py
- [ ] T051 [P] [US3] Integration test for personalization feature in tests/integration/test_personalization.py

### Implementation for User Story 3

- [x] T052 [P] [US3] Create User model in backend/src/models/user.py
- [x] T053 [US3] Implement UserService in backend/src/services/user_service.py (depends on T052)
- [x] T054 [US3] Implement user profile API endpoints in backend/src/api/user.py
- [ ] T055 [US3] Create user onboarding flow with background questions
- [x] T056 [US3] Implement chapter personalization logic in backend/src/services/personalization_service.py
- [x] T057 [US3] Add "Adapt this chapter for me" button in frontend/src/components/ChapterPersonalization.js
- [ ] T058 [US3] Create user profile management UI in frontend/src/components/UserProfile.js
- [ ] T059 [US3] Implement content regeneration based on user profile
- [ ] T060 [US3] Add user progress tracking for personalized content

**Checkpoint**: At this point, User Stories 1, 2 AND 3 should all work independently

---

## Phase 6: User Story 4 - Access Content in Multiple Languages (Priority: P4)

**Goal**: Provide Urdu translation toggle for textbook content to increase accessibility for a broader audience

**Independent Test**: Verify users can toggle between English and Urdu content per chapter and that the translations are accurate and complete

### Tests for User Story 4 (OPTIONAL - only if tests requested) ⚠️

- [ ] T061 [P] [US4] Contract test for translation endpoint in tests/contract/test_translation.py
- [ ] T062 [P] [US4] Integration test for language toggle functionality in tests/integration/test_translation.py

### Implementation for User Story 4

- [ ] T063 [P] [US4] Update Chapter model to include Urdu content fields in backend/src/models/chapter.py
- [ ] T064 [US4] Implement translation API endpoints in backend/src/api/translation.py
- [ ] T065 [US4] Create Urdu translation service in backend/src/services/translation_service.py
- [ ] T066 [US4] Add translation cache mechanism to improve performance
- [ ] T067 [US4] Create "Translate to Urdu" button component in frontend/src/components/TranslationToggle.js
- [ ] T068 [US4] Implement language toggle functionality in frontend/src/components/LanguageSwitcher.js
- [ ] T069 [US4] Add Urdu content to chapter models (initial placeholder translations)
- [ ] T070 [US4] Create language preference storage in user profiles

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Deployment & Polish (Bonus Features)

**Goal**: Complete bonus features and prepare for deployment

### Bonus Feature 1: Authentication System

- [ ] T071 [P] Complete Better-Auth setup in frontend/src/auth/
- [ ] T072 [P] Implement onboarding questions during signup flow
- [ ] T073 Save user profiles in Neon DB with background information

### Bonus Feature 2: Additional Polish

- [ ] T074 [P] Documentation updates in docs/
- [ ] T075 Code cleanup and refactoring
- [ ] T076 Performance optimization across all stories
- [ ] T077 [P] Additional unit tests (if requested) in tests/unit/
- [ ] T078 Security hardening
- [ ] T079 Run quickstart.md validation
- [ ] T080 Test Docusaurus build process
- [ ] T081 Push to GitHub main branch
- [ ] T082 Verify GitHub Pages deployment

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Deployment & Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - May integrate with US1/US2/US3 but should be independently testable

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all models for User Story 1 together:
Task: "Create Chapter model in backend/src/models/chapter.py"
Task: "Create UserProgress model in backend/src/models/user_progress.py"

# Launch all chapter content creation together:
Task: "Create Introduction to Physical AI chapter content in frontend/docs/intro.md"
Task: "Create ROS 2 Fundamentals chapter content in frontend/docs/ros2/intro.md"
Task: "Create Gazebo Simulation chapter content in frontend/docs/gazebo/intro.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Story 4 → Test independently → Deploy/Demo
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
   - Developer D: User Story 4
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence