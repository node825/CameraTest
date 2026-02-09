# Implementation Plan: Face Recognition QA System

## Context

This plan details the implementation of a **Face Recognition QA Test System** - a full-stack web application designed as a testing ground for Senior QA Team Lead assessment. The system simulates a queue-based image processing workflow where multiple users concurrently identify people in images.

**Current State:** Only a specification document exists ([QA_SYSTEM_PROMPT_EN.md](c:\Users\NeomiTova\Documents\TestImages\QA_SYSTEM_PROMPT_EN.md)) - no code has been written yet.

**User Requirements:**

1. Establish project structure with clear build plan
2. **Enforce English-only code** - NO Hebrew in variable names, functions, classes, or comments
3. **Create comprehensive documentation area** - both inline code documentation and separate documentation files

**Why This Change is Needed:**

- Professional development practices require English-only code for international collaboration
- Comprehensive documentation ensures maintainability and enables QA candidates to understand the codebase
- Clear project structure with proper tooling enforces code quality standards from day one

---

## Project Architecture

### Technology Stack

**Backend:**

- Node.js 18+ with TypeScript (strict mode)
- Express.js + Socket.io for real-time communication
- Winston/Pino for logging, Zod for validation
- Swagger/OpenAPI for API documentation

**Frontend:**

- React 18+ with TypeScript
- Vite build tool, Zustand state management
- Axios for HTTP, socket.io-client for WebSocket

**DevOps:**

- npm workspaces (monorepo)
- Docker & Docker Compose

### Monorepo Structure

```
c:\Users\NeomiTova\Documents\TestImages\
├── package.json                    # Root workspace config
├── .gitignore
├── .editorconfig
├── .prettierrc
├── .eslintrc.json                  # Root ESLint with English-only rules
├── docker-compose.yml
├── README.md
├── CONTRIBUTING.md
├── CODE_STYLE.md
├── ARCHITECTURE.md
├── .vscode/
│   ├── settings.json               # Unicode highlighting
│   └── extensions.json
├── .husky/
│   └── pre-commit                  # English-only validation hook
├── docs/                           # Documentation directory
│   ├── api/
│   │   ├── README.md
│   │   ├── authentication.md
│   │   ├── images.md
│   │   ├── queue.md
│   │   └── websocket.md
│   ├── development/
│   │   ├── setup.md
│   │   ├── testing.md
│   │   ├── deployment.md
│   │   └── troubleshooting.md
│   ├── architecture/
│   │   ├── overview.md
│   │   ├── backend.md
│   │   ├── frontend.md
│   │   └── data-flow.md
│   └── guidelines/
│       ├── english-only.md         # CRITICAL: English-only policy
│       ├── naming-conventions.md
│       ├── error-handling.md
│       └── logging.md
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── imageController.ts
│   │   │   ├── statsController.ts
│   │   │   └── systemController.ts
│   │   ├── services/
│   │   │   ├── authService.ts
│   │   │   ├── imageService.ts
│   │   │   ├── queueService.ts
│   │   │   └── statsService.ts
│   │   ├── repositories/
│   │   │   ├── interfaces.ts
│   │   │   ├── imageRepository.ts
│   │   │   └── userRepository.ts
│   │   ├── models/
│   │   │   ├── errors.ts
│   │   │   └── types.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── requestLogger.ts
│   │   │   └── validateRequest.ts
│   │   ├── socket/
│   │   │   └── socketHandler.ts
│   │   ├── validators/
│   │   │   └── schemas.ts
│   │   ├── config/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── helpers.ts
│   │   ├── routes.ts
│   │   └── app.ts
│   ├── scripts/
│   │   ├── resetData.ts
│   │   ├── seedData.ts
│   │   └── simulateCamera.ts
│   ├── data/
│   │   ├── images.json             # 20 mockup images
│   │   └── users.json              # Test users
│   ├── logs/
│   │   └── .gitkeep
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── helpers/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .eslintrc.json
│   ├── .env.example
│   ├── Dockerfile
│   └── README.md
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Loading.tsx
│   │   │   │   └── ErrorMessage.tsx
│   │   │   ├── auth/
│   │   │   │   └── LoginForm.tsx
│   │   │   ├── images/
│   │   │   │   ├── ImageViewer.tsx
│   │   │   │   └── ImageActions.tsx
│   │   │   └── stats/
│   │   │       ├── StatsPanel.tsx
│   │   │       └── QueueStatus.tsx
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useImages.ts
│   │   │   ├── useSocket.ts
│   │   │   └── useStats.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── imageService.ts
│   │   │   └── socketService.ts
│   │   ├── stores/
│   │   │   ├── authStore.ts
│   │   │   ├── imageStore.ts
│   │   │   └── statsStore.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── formatters.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   │   └── images/                 # 20 placeholder images
│   ├── tests/
│   │   ├── unit/
│   │   ├── e2e/
│   │   └── helpers/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .eslintrc.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── README.md
└── shared/
    ├── types/
    │   └── index.ts                # Shared TypeScript types
    ├── package.json
    ├── tsconfig.json
    └── README.md
```

---

## English-Only Code Enforcement

### Policy Overview

**ALL code must use English exclusively:**

- ✅ Variable names: `userName`, `imageQueue`, `processingTimeout`
- ✅ Function names: `assignImage()`, `getNextUser()`, `validateRequest()`
- ✅ Class names: `ImageService`, `QueueManager`, `UserRepository`
- ✅ Interface names: `IImageRepository`, `ILogger`, `IQueueService`
- ✅ Comments: `// Process the next image`
- ✅ Commit messages: `feat: add image timeout handling`

**Exception:** User-facing string content CAN be in any language if needed:

```typescript
// ✅ CORRECT - English code, Hebrew content
const welcomeMessage = 'ברוכים הבאים למערכת';
```

### Enforcement Mechanisms

**1. ESLint Configuration** - [.eslintrc.json](c:\Users\NeomiTova\Documents\TestImages.eslintrc.json)

```json
{
  "plugins": ["@typescript-eslint", "ascii"],
  "rules": {
    "ascii/valid-name": [
      "error",
      {
        "message": "Use only English (ASCII) characters in identifiers. Hebrew or non-English names are not allowed."
      }
    ],
    "@typescript-eslint/naming-convention": [
      "error",
      {
        "selector": "default",
        "format": ["camelCase"],
        "filter": {
          "regex": "[^\\x00-\\x7F]",
          "match": false
        }
      }
    ]
  }
}
```

**Required packages:**

- `eslint-plugin-ascii` - Detects non-ASCII identifiers
- `@typescript-eslint/eslint-plugin` - TypeScript linting with naming conventions

**2. Pre-commit Hook** - [.husky/pre-commit](.husky/pre-commit)

```bash
# Check for non-ASCII characters in TypeScript files
NON_ASCII_FOUND=false
for FILE in $FILES; do
  if grep -P '[^\x00-\x7F]' "$FILE" | grep -Pv '["'\''][^"'\'']*[^\x00-\x7F][^"'\'']*["'\'']' > /dev/null; then
    echo "❌ Non-English characters found in: $FILE"
    NON_ASCII_FOUND=true
  fi
done

if [ "$NON_ASCII_FOUND" = true ]; then
  echo "ERROR: Non-English identifiers detected!"
  exit 1
fi

npx eslint $FILES
```

**Setup:** `npm install husky --save-dev` and `npx husky install`

**3. IDE Configuration** - [.vscode/settings.json](.vscode/settings.json)

```json
{
  "editor.unicodeHighlight.nonBasicASCII": true,
  "editor.unicodeHighlight.ambiguousCharacters": true,
  "editor.renderControlCharacters": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

**4. Comprehensive Documentation** - [docs/guidelines/english-only.md](docs/guidelines/english-only.md)

This document will contain:

- Rationale for English-only policy
- Detailed examples of correct/incorrect code
- Quick reference table
- Enforcement mechanism descriptions

---

## Documentation Architecture

### Documentation Levels

**1. Inline Code Documentation (TSDoc/JSDoc)**

Every class, interface, and public method must have TSDoc documentation:

````typescript
/**
 * Service responsible for managing the image processing queue.
 *
 * This service handles image assignment, timeout management, and queue state.
 * It ensures only one user can process an image at a time and automatically
 * returns images to the queue if not processed within the timeout.
 *
 * @example
 * ```typescript
 * const queueService = new QueueService(imageRepository, logger);
 * const nextImage = await queueService.dequeue(userId);
 * ```
 */
export class QueueService {
  /**
   * Creates a new QueueService instance.
   *
   * @param imageRepository - Repository for image data access
   * @param logger - Logger instance for operation tracking
   */
  constructor(
    private imageRepository: IImageRepository,
    private logger: ILogger
  ) {}

  /**
   * Retrieves the next available image from the queue and assigns it to a user.
   *
   * @param userId - The unique identifier of the user requesting an image
   * @returns Promise resolving to the assigned image, or null if queue is empty
   * @throws {QueueEmptyError} When no images are available in the queue
   */
  async dequeue(userId: string): Promise<FaceImage | null> {
    // Implementation
  }
}
````

**React Components:**

````typescript
/**
 * ImageViewer component displays the current image being processed.
 *
 * Features:
 * - Displays image with metadata
 * - Shows countdown timer for processing timeout
 * - Handles loading and error states
 *
 * @component
 * @example
 * ```tsx
 * <ImageViewer image={currentImage} timeRemaining={45} />
 * ```
 */
export const ImageViewer: React.FC<ImageViewerProps> = ({
  image,
  timeRemaining,
}) => {
  // Implementation
};
````

**2. API Documentation** - [docs/api/](docs/api/)

Separate markdown files for each API domain:

- [authentication.md](docs/api/authentication.md) - Login, logout, session management
- [images.md](docs/api/images.md) - Image processing endpoints
- [queue.md](docs/api/queue.md) - Queue status and management
- [websocket.md](docs/api/websocket.md) - Real-time event documentation

**Plus Swagger/OpenAPI:**

- Interactive API docs at `GET /api/docs`
- Generated from JSDoc comments using `swagger-jsdoc`
- Served with `swagger-ui-express`

**3. Development Documentation** - [docs/development/](docs/development/)

- [setup.md](docs/development/setup.md) - Environment setup, installation instructions
- [testing.md](docs/development/testing.md) - Testing strategy (infrastructure only, no pre-written tests)
- [deployment.md](docs/development/deployment.md) - Docker deployment procedures
- [troubleshooting.md](docs/development/troubleshooting.md) - Common issues and solutions

**4. Architecture Documentation** - [docs/architecture/](docs/architecture/)

- [overview.md](docs/architecture/overview.md) - System architecture overview
- [backend.md](docs/architecture/backend.md) - Backend layered architecture, dependency injection
- [frontend.md](docs/architecture/frontend.md) - React component structure, state management
- [data-flow.md](docs/architecture/data-flow.md) - Request/response flows, WebSocket events

**5. Guidelines Documentation** - [docs/guidelines/](docs/guidelines/)

- [english-only.md](docs/guidelines/english-only.md) - **CRITICAL** English-only policy
- [naming-conventions.md](docs/guidelines/naming-conventions.md) - File, variable, function naming
- [error-handling.md](docs/guidelines/error-handling.md) - Error response patterns
- [logging.md](docs/guidelines/logging.md) - Logging standards and context

**6. Root Documentation Files**

- [README.md](README.md) - Quick start, test users, basic commands
- [CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [CODE_STYLE.md](CODE_STYLE.md) - Code style guide summary
- [ARCHITECTURE.md](ARCHITECTURE.md) - High-level architecture overview

---

## Implementation Status Tracker

| Phase                                     | Status       | Completed Date |
| ----------------------------------------- | ------------ | -------------- |
| **Phase 1.1**: Repository Initialization  | ✅ COMPLETED | 2026-02-09     |
| **Phase 1.2**: Code Quality Configuration | ✅ COMPLETED | 2026-02-09     |
| **Phase 1.3**: Documentation Structure    | ✅ COMPLETED | 2026-02-09     |
| **Phase 2**: Shared Types                 | ✅ COMPLETED | 2026-02-09     |
| **Phase 3**: Backend Foundation           | ✅ COMPLETED | 2026-02-09     |
| **Phase 4**: Frontend Foundation          | ✅ COMPLETED | 2026-02-09     |
| **Phase 5**: DevOps                       | ✅ COMPLETED | 2026-02-09     |
| **Phase 6**: Documentation Completion     | ✅ COMPLETED | 2026-02-09     |
| **Phase 7**: Testing Infrastructure       | ✅ COMPLETED | 2026-02-09     |

### Implementation Guidelines

**⚠️ IMPORTANT**:

1. **Git Commit**: Perform a Git commit at the end of each phase to track progress and ensure version control.
2. **Runtime Testing**: Test the application after completing major phases to catch issues early:
   - **After Phase 3 (Backend)**: Run server (`npm run dev:server`), verify no TypeScript errors, check API responds
   - **After Phase 4 (Frontend)**: Run client (`npm run dev:client`), verify no build errors, check UI loads
   - **After Phase 5 (DevOps)**: Run full stack with Docker (`docker-compose up`), verify integration works

### Latest Update

**Phase 7 - Testing Infrastructure** ✅ COMPLETED (2026-02-09)
- ✅ Added Jest and Supertest to server/package.json with test scripts
- ✅ Added Vitest, React Testing Library, and Playwright to client/package.json
- ✅ Created jest.config.js for server with ts-jest preset
- ✅ Created vitest.config.ts for client with jsdom environment
- ✅ Created playwright.config.ts for E2E testing
- ✅ Created server/tests/setup.ts with Jest test environment configuration
- ✅ Created client/tests/setup.ts with Vitest and testing-library setup
- ✅ Created test directory structures (unit/, integration/, e2e/, helpers/)
- ✅ Created comprehensive README.md files for all test directories
- ✅ Created helper README files with examples and usage instructions
- ✅ Added .gitkeep files to maintain directory structure
- ✅ Infrastructure-only setup - no pre-written tests (intentional for QA assessment)

**Phase 6 - Documentation Completion** ✅ COMPLETED (2026-02-09)
- ✅ Created comprehensive API documentation (5 files)
  - README.md with API overview
  - authentication.md with login/auth endpoints
  - images.md with all image endpoints
  - queue.md with queue and stats endpoints
  - websocket.md with real-time events
- ✅ Created development documentation (4 files)
  - setup.md with complete setup instructions
  - testing.md with testing strategy and infrastructure
  - deployment.md with Docker and manual deployment
  - troubleshooting.md with common issues and solutions
- ✅ Created architecture documentation (4 files)
  - overview.md with system architecture
  - backend.md with backend layered architecture
  - frontend.md with React component architecture
  - data-flow.md with request/response flows
- ✅ Created guidelines documentation (2 files)
  - error-handling.md with error patterns
  - logging.md with logging standards
- ✅ All documentation in English with code examples
- ✅ Cross-referenced documentation structure
- ✅ Professional, comprehensive, and ready for production

**Phase 5 - DevOps** ✅ COMPLETED (2026-02-09)

- ✅ Created server/Dockerfile with multi-stage build for production
- ✅ Created client/Dockerfile with nginx for static file serving
- ✅ Created docker-compose.yml with health checks and restart policies
- ✅ Created .dockerignore files for server, client, and root
- ✅ Created nginx.conf with API/WebSocket proxy configuration
- ✅ Created .env.example with all environment variables
- ✅ Updated README.md with comprehensive Docker deployment instructions
- ✅ Configured non-root users in containers for security
- ✅ Added proper networking between services
- ✅ Implemented health checks for both services

**Phase 4 - Frontend Foundation** ✅ COMPLETED (2026-02-09)

- ✅ Created client/package.json with React + TypeScript + Vite + Zustand
- ✅ Created client/tsconfig.json with strict mode and path aliases
- ✅ Created client/vite.config.ts with proxy configuration
- ✅ Created core services (api.ts, authService.ts, imageService.ts, socketService.ts)
- ✅ Created Zustand state stores (authStore.ts, imageStore.ts, statsStore.ts)
- ✅ Created custom React hooks (useAuth, useImages, useSocket, useStats)
- ✅ Created common components (Button, Card, Loading, ErrorMessage)
- ✅ Created feature components (LoginForm, ImageViewer, ImageActions, StatsPanel, QueueStatus)
- ✅ Created pages (LoginPage, DashboardPage, NotFoundPage)
- ✅ Created App.tsx with routing and authentication flow
- ✅ Created main.tsx entry point
- ✅ Added Tailwind CSS configuration
- ✅ Added utility formatters
- ✅ Added missing shared types (SubmitResultRequest, CreateImageRequest)
- ✅ Fixed all TypeScript compilation errors
- ✅ Verified both server and client builds successfully

**Phase 2 - Shared Types** ✅ COMPLETED (2026-02-09)

- ✅ Created shared/package.json with package configuration
- ✅ Created shared/tsconfig.json with strict TypeScript configuration
- ✅ Created shared/README.md with comprehensive usage documentation
- ✅ Created shared/types/index.ts with all type definitions:
  - Core entities (User, FaceImage, Person)
  - Enums (ImageStatus, ErrorCode)
  - Statistics types (UserStats, SystemStats, QueueStatus)
  - API request/response types (Login, ImageAction, etc.)
  - WebSocket event types (ImageAssigned, QueueUpdated, etc.)
  - Utility types and type guards
  - Constants (timeouts, limits)

**Phase 1.3 - Documentation Structure** ✅ COMPLETED (2026-02-09)

- ✅ Created docs/ directory structure (api/, development/, architecture/, guidelines/)
- ✅ Created CONTRIBUTING.md with contribution guidelines and workflows
- ✅ Created CODE_STYLE.md with comprehensive code style guide
- ✅ Created ARCHITECTURE.md with system architecture overview
- ✅ Created docs/guidelines/english-only.md - **COMPREHENSIVE** English-only policy document
- ✅ Created docs/guidelines/naming-conventions.md with detailed naming rules

**Phase 1.2 - Code Quality Configuration** ✅ COMPLETED (2026-02-09)

- ✅ Created .prettierrc for code formatting
- ✅ Created root .eslintrc.json with English-only enforcement (eslint-plugin-ascii)
- ✅ Installed and configured Husky for Git hooks
- ✅ Created .husky/pre-commit hook for English-only validation
- ✅ Created .vscode/settings.json with Unicode highlighting
- ✅ Created .vscode/extensions.json with recommended extensions

**Phase 1.1 - Repository Initialization** ✅ COMPLETED (2026-02-09)

- ✅ Initialized Git repository
- ✅ Created .gitignore (node_modules, logs, .env)
- ✅ Created .editorconfig (consistent editor settings)
- ✅ Created root package.json (workspace configuration)
- ✅ Created README.md (project overview)

---

## Build Order and Implementation Sequence

### Phase 1: Foundation (Days 1-2)

**Step 1.1: Repository Initialization**

1. Initialize Git repository: `git init`
2. Create [.gitignore](.gitignore) - prevent committing node_modules, logs, .env
3. Create [.editorconfig](.editorconfig) - consistent editor settings
4. Create root [package.json](package.json) with workspace configuration
5. Create [README.md](README.md) with basic project overview

**Step 1.2: Code Quality Configuration** 6. Create [.prettierrc](.prettierrc) for code formatting 7. Create root [.eslintrc.json](.eslintrc.json) with English-only enforcement 8. Install Husky: `npm install husky --save-dev` 9. Setup Husky: `npx husky install` 10. Create [.husky/pre-commit](.husky/pre-commit) hook for English-only validation 11. Create [.vscode/settings.json](.vscode/settings.json) - Unicode highlighting 12. Create [.vscode/extensions.json](.vscode/extensions.json) - Recommended extensions

**Step 1.3: Documentation Structure** 13. Create `docs/` directory structure (api/, development/, architecture/, guidelines/) 14. Create [CONTRIBUTING.md](CONTRIBUTING.md) 15. Create [CODE_STYLE.md](CODE_STYLE.md) 16. Create [ARCHITECTURE.md](ARCHITECTURE.md) (initial outline) 17. Create [docs/guidelines/english-only.md](docs/guidelines/english-only.md) - **COMPREHENSIVE** 18. Create [docs/guidelines/naming-conventions.md](docs/guidelines/naming-conventions.md)

### Phase 2: Shared Types (Days 2-3)

**Step 2.1: Shared Package Setup**

1. Create [shared/package.json](shared/package.json)
2. Create [shared/tsconfig.json](shared/tsconfig.json)
3. Create [shared/README.md](shared/README.md)

**Step 2.2: Core Type Definitions** 4. Create [shared/types/index.ts](shared/types/index.ts) with all interfaces:

- User, FaceImage, ImageStatus enum
- QueueStatus, UserStats, SystemStats
- API request/response types
- ApiResponse interface, ErrorCode enum
- WebSocket event types

### Phase 3: Backend Foundation (Days 3-5)

**Step 3.1: Server Project Setup**

1. Create [server/package.json](server/package.json) with dependencies
2. Create [server/tsconfig.json](server/tsconfig.json) (extends shared config)
3. Create [server/.eslintrc.json](server/.eslintrc.json) (extends root config)
4. Create [server/.env.example](server/.env.example)
5. Create [server/README.md](server/README.md)

**Step 3.2: Core Infrastructure** 6. Create [server/src/config/index.ts](server/src/config/index.ts) - Configuration management 7. Create [server/src/models/errors.ts](server/src/models/errors.ts) - Custom error classes 8. Create [server/src/models/types.ts](server/src/models/types.ts) - Server-specific types 9. Create [server/src/utils/helpers.ts](server/src/utils/helpers.ts) - Helper functions

**Step 3.3: Middleware** 10. Create [server/src/middleware/errorHandler.ts](server/src/middleware/errorHandler.ts) 11. Create [server/src/middleware/requestLogger.ts](server/src/middleware/requestLogger.ts) 12. Create [server/src/middleware/auth.ts](server/src/middleware/auth.ts) 13. Create [server/src/middleware/validateRequest.ts](server/src/middleware/validateRequest.ts)

**Step 3.4: Data Layer** 14. Create [server/data/users.json](server/data/users.json) with mock data (3 users) 15. Create [server/data/images.json](server/data/images.json) with 20 mockup images 16. Create [server/src/repositories/interfaces.ts](server/src/repositories/interfaces.ts) 17. Create [server/src/repositories/userRepository.ts](server/src/repositories/userRepository.ts) 18. Create [server/src/repositories/imageRepository.ts](server/src/repositories/imageRepository.ts)

**Step 3.5: Business Logic** 19. Create [server/src/services/authService.ts](server/src/services/authService.ts) 20. Create [server/src/services/queueService.ts](server/src/services/queueService.ts) - **CORE** 21. Create [server/src/services/imageService.ts](server/src/services/imageService.ts) 22. Create [server/src/services/statsService.ts](server/src/services/statsService.ts)

**Step 3.6: API Layer** 23. Create [server/src/validators/schemas.ts](server/src/validators/schemas.ts) - Zod schemas 24. Create [server/src/controllers/authController.ts](server/src/controllers/authController.ts) 25. Create [server/src/controllers/imageController.ts](server/src/controllers/imageController.ts) 26. Create [server/src/controllers/statsController.ts](server/src/controllers/statsController.ts) 27. Create [server/src/controllers/systemController.ts](server/src/controllers/systemController.ts) 28. Create [server/src/routes.ts](server/src/routes.ts)

**Step 3.7: Real-time Communication** 29. Create [server/src/socket/socketHandler.ts](server/src/socket/socketHandler.ts)

**Step 3.8: Application Entry** 30. Create [server/src/app.ts](server/src/app.ts) - Express app setup

**Step 3.9: Utility Scripts** 31. Create [server/scripts/resetData.ts](server/scripts/resetData.ts) 32. Create [server/scripts/seedData.ts](server/scripts/seedData.ts) 33. Create [server/scripts/simulateCamera.ts](server/scripts/simulateCamera.ts)

### Phase 4: Frontend Foundation (Days 6-8)

**Step 4.1: Client Project Setup**

1. Create [client/package.json](client/package.json) with dependencies
2. Create [client/tsconfig.json](client/tsconfig.json) (extends shared config)
3. Create [client/.eslintrc.json](client/.eslintrc.json) (extends root config)
4. Create [client/vite.config.ts](client/vite.config.ts)
5. Create [client/README.md](client/README.md)

**Step 4.2: Core Services** 6. Create [client/src/services/api.ts](client/src/services/api.ts) - Axios instance 7. Create [client/src/services/authService.ts](client/src/services/authService.ts) 8. Create [client/src/services/imageService.ts](client/src/services/imageService.ts) 9. Create [client/src/services/socketService.ts](client/src/services/socketService.ts)

**Step 4.3: State Management** 10. Create [client/src/stores/authStore.ts](client/src/stores/authStore.ts) - Zustand 11. Create [client/src/stores/imageStore.ts](client/src/stores/imageStore.ts) 12. Create [client/src/stores/statsStore.ts](client/src/stores/statsStore.ts)

**Step 4.4: Custom Hooks** 13. Create [client/src/hooks/useAuth.ts](client/src/hooks/useAuth.ts) 14. Create [client/src/hooks/useImages.ts](client/src/hooks/useImages.ts) 15. Create [client/src/hooks/useSocket.ts](client/src/hooks/useSocket.ts) 16. Create [client/src/hooks/useStats.ts](client/src/hooks/useStats.ts)

**Step 4.5: Common Components** 17. Create [client/src/components/common/Button.tsx](client/src/components/common/Button.tsx) 18. Create [client/src/components/common/Card.tsx](client/src/components/common/Card.tsx) 19. Create [client/src/components/common/Loading.tsx](client/src/components/common/Loading.tsx) 20. Create [client/src/components/common/ErrorMessage.tsx](client/src/components/common/ErrorMessage.tsx)

**Step 4.6: Feature Components** 21. Create [client/src/components/auth/LoginForm.tsx](client/src/components/auth/LoginForm.tsx) 22. Create [client/src/components/images/ImageViewer.tsx](client/src/components/images/ImageViewer.tsx) 23. Create [client/src/components/images/ImageActions.tsx](client/src/components/images/ImageActions.tsx) 24. Create [client/src/components/stats/StatsPanel.tsx](client/src/components/stats/StatsPanel.tsx) 25. Create [client/src/components/stats/QueueStatus.tsx](client/src/components/stats/QueueStatus.tsx)

**Step 4.7: Pages** 26. Create [client/src/pages/LoginPage.tsx](client/src/pages/LoginPage.tsx) 27. Create [client/src/pages/DashboardPage.tsx](client/src/pages/DashboardPage.tsx) 28. Create [client/src/pages/NotFoundPage.tsx](client/src/pages/NotFoundPage.tsx)

**Step 4.8: Application Entry** 29. Create [client/src/App.tsx](client/src/App.tsx) - Routing and layout 30. Create [client/src/main.tsx](client/src/main.tsx) - Entry point

**Step 4.9: Static Assets** 31. Add 20 placeholder images to [client/public/images/](client/public/images/)

### Phase 5: DevOps (Days 9-10)

**Step 5.1: Docker Configuration**

1. Create [server/Dockerfile](server/Dockerfile)
2. Create [client/Dockerfile](client/Dockerfile)
3. Create [docker-compose.yml](docker-compose.yml)
4. Create `.dockerignore` files

### Phase 6: Documentation Completion (Days 10-11)

**Step 6.1: API Documentation**

1. Complete [docs/api/README.md](docs/api/README.md)
2. Complete [docs/api/authentication.md](docs/api/authentication.md)
3. Complete [docs/api/images.md](docs/api/images.md)
4. Complete [docs/api/queue.md](docs/api/queue.md)
5. Complete [docs/api/websocket.md](docs/api/websocket.md)
6. Configure Swagger/OpenAPI in server

**Step 6.2: Development Documentation** 7. Complete [docs/development/setup.md](docs/development/setup.md) 8. Complete [docs/development/testing.md](docs/development/testing.md) 9. Complete [docs/development/deployment.md](docs/development/deployment.md) 10. Complete [docs/development/troubleshooting.md](docs/development/troubleshooting.md)

**Step 6.3: Architecture Documentation** 11. Complete [docs/architecture/overview.md](docs/architecture/overview.md) 12. Complete [docs/architecture/backend.md](docs/architecture/backend.md) 13. Complete [docs/architecture/frontend.md](docs/architecture/frontend.md) 14. Complete [docs/architecture/data-flow.md](docs/architecture/data-flow.md)

**Step 6.4: Guidelines Documentation** 15. Complete [docs/guidelines/error-handling.md](docs/guidelines/error-handling.md) 16. Complete [docs/guidelines/logging.md](docs/guidelines/logging.md)

**Step 6.5: Root Documentation** 17. Finalize [README.md](README.md) with quick start guide and test users

### Phase 7: Testing Infrastructure (Day 12)

1. Add testing frameworks to [server/package.json](server/package.json) - Jest, Supertest
2. Add testing frameworks to [client/package.json](client/package.json) - Vitest, React Testing Library, Playwright
3. Create `server/tests/` directory structure
4. Create `client/tests/` directory structure
5. Document testing approach in [docs/development/testing.md](docs/development/testing.md)

**Note:** No pre-written tests - that's the QA candidate's task. Only infrastructure.

---

## Critical Files to Create First

### Tier 1: Must-Have Foundation (Create Immediately)

1. **[.gitignore](.gitignore)** - Prevent committing sensitive data, node_modules, logs
2. **[package.json](package.json) (root)** - Workspace configuration
3. **[.eslintrc.json](.eslintrc.json) (root)** - English-only enforcement
4. **[shared/types/index.ts](shared/types/index.ts)** - Type definitions (contract between frontend/backend)
5. **[docs/guidelines/english-only.md](docs/guidelines/english-only.md)** - **CRITICAL** policy document

### Tier 2: Core Configuration

6. [server/package.json](server/package.json) - Backend dependencies
7. [client/package.json](client/package.json) - Frontend dependencies
8. [server/tsconfig.json](server/tsconfig.json) - TypeScript config
9. [client/tsconfig.json](client/tsconfig.json) - TypeScript config
10. [server/.env.example](server/.env.example) - Environment variables template

### Tier 3: Core Implementation

11. [server/src/config/index.ts](server/src/config/index.ts) - Configuration management
12. [server/src/models/errors.ts](server/src/models/errors.ts) - Error handling foundation
13. [server/src/repositories/interfaces.ts](server/src/repositories/interfaces.ts) - Repository contracts
14. [server/src/services/queueService.ts](server/src/services/queueService.ts) - **CORE** business logic
15. [server/src/app.ts](server/src/app.ts) - Application entry point

---

## Key Implementation Patterns

### 1. Dependency Injection (Testability)

```typescript
// ✅ CORRECT - Dependencies injected
class ImageService {
  constructor(
    private imageRepository: IImageRepository,
    private queueService: IQueueService,
    private logger: ILogger
  ) {}
}

// ❌ WRONG - Hardcoded dependencies
class ImageService {
  private imageRepository = new ImageRepository();
}
```

### 2. Interface-Based Design

```typescript
// repositories/interfaces.ts
export interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
  update(id: string, data: Partial<FaceImage>): Promise<FaceImage>;
}
```

### 3. Consistent Error Responses

```typescript
// All API responses follow ApiResponse interface
return res.json({
  success: true,
  data: image,
  timestamp: new Date().toISOString(),
});

// Errors
return res.status(404).json({
  success: false,
  error: {
    code: ErrorCode.QUEUE_EMPTY,
    message: 'No images available in queue',
  },
  timestamp: new Date().toISOString(),
});
```

### 4. Structured Logging

```typescript
this.logger.info('Image assigned to user', {
  userId,
  imageId,
  action: 'assignImage',
  duration: Date.now() - startTime,
});
```

### 5. WebSocket Real-time Updates

```typescript
// After state change, emit to all clients
await this.imageRepository.update(imageId, { status: ImageStatus.MATCHED });
this.socketService.emit('image:matched', { imageId, byUser: userId });
this.socketService.emit('queue:updated', {
  waitingCount: await this.queueService.getWaitingCount(),
});
```

---

## Verification and Testing

### Success Criteria

**1. Structure Verification**

- All directories exist with correct structure
- Monorepo workspace configured: `npm install` works from root
- Docker setup: `docker-compose up` starts both services

**2. English-Only Enforcement**

- ESLint catches non-ASCII identifiers: `npx eslint .`
- Pre-commit hook prevents Hebrew code
- IDE highlights non-ASCII characters

**3. Documentation Completeness**

- All planned documentation files exist
- API docs accessible: `http://localhost:3000/api/docs`
- Inline TSDoc on all public classes/methods

**4. Code Quality**

- TypeScript compiles: `npm run build` (in server and client)
- ESLint passes: `npx eslint .`
- Prettier formatting: `npx prettier --check .`

**5. Functionality**

- Server starts: `cd server && npm run dev`
- Client starts: `cd client && npm run dev`
- Can login with test users (david/1234, sarah/1234, admin/admin)
- WebSocket connection establishes
- Images can be fetched and processed

### Test Commands

```bash
# Install all dependencies
npm run install:all

# Run both server and client
npm run dev

# Access application
# Frontend: http://localhost:5173
# Backend API: http://localhost:3000/api
# API Docs: http://localhost:3000/api/docs
# WebSocket: ws://localhost:3000

# Test users
# Username: david, Password: 1234
# Username: sarah, Password: 1234
# Username: admin, Password: admin

# Reset data
npm run reset

# Simulate camera
npm run simulate:camera
```

---

## Additional Notes

### What NOT to Include

- No real database (PostgreSQL, MongoDB) - use JSON files
- No elaborate security - simple JWT is sufficient
- No complex styling - basic readable CSS
- **No pre-written tests** - QA candidate writes those
- No CI/CD pipeline

### Dependencies Summary

**Root package.json:**

```json
{
  "devDependencies": {
    "eslint": "^8.56.0",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "eslint-plugin-ascii": "^1.0.0",
    "prettier": "^3.2.4",
    "husky": "^8.0.3",
    "concurrently": "^8.2.2"
  }
}
```

**Server dependencies:**

- express, socket.io, winston/pino, zod, swagger-jsdoc, swagger-ui-express
- tsx (dev), typescript, @types/node, @types/express

**Client dependencies:**

- react, react-dom, zustand, axios, socket.io-client
- vite, @vitejs/plugin-react, typescript, @types/react

### Naming Conventions Summary

| Element     | Format                   | Example                                |
| ----------- | ------------------------ | -------------------------------------- |
| Variables   | camelCase                | `imageQueue`, `userName`               |
| Functions   | camelCase                | `assignImage()`, `getNextUser()`       |
| Classes     | PascalCase               | `ImageService`, `QueueManager`         |
| Interfaces  | PascalCase + 'I' prefix  | `IImageRepository`, `ILogger`          |
| Types/Enums | PascalCase               | `ImageStatus`, `ErrorCode`             |
| Constants   | UPPER_SNAKE_CASE         | `MAX_QUEUE_SIZE`, `DEFAULT_TIMEOUT`    |
| Files       | kebab-case or PascalCase | `image-service.ts`, `QueueManager.tsx` |
| Folders     | kebab-case               | `controllers/`, `image-processing/`    |

---

## Summary

This plan establishes a professional, maintainable Face Recognition QA System with:

1. **Strict English-only code enforcement** via ESLint, pre-commit hooks, and comprehensive documentation
2. **Multi-level documentation architecture** including inline TSDoc, API docs (Swagger), development guides, and architecture documentation
3. **Clean monorepo structure** with shared types and separated concerns
4. **Testable architecture** using dependency injection and interfaces
5. **Clear build sequence** from foundation to completion

The implementation follows industry best practices while remaining simple enough for QA assessment purposes.
