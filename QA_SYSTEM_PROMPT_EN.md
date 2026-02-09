# Request: Create a Face Recognition System for QA Automation Assessment

## Project Purpose
Create a minimal yet professional system to serve as a foundation for a QA Automation assessment
for a Senior QA Team Lead position. The system should enable writing tests at various levels:
Unit, Integration, API, E2E, UI, Real-time.

---

## Functional Description of the System
A face recognition system from images:
1. A (simulated) camera "streams" images to a processing queue
2. Multiple users can access the system concurrently
3. Each user receives an image from the queue, identifies the person in the image, and marks it as "matched"
4. An image that wasn't processed within X time returns to the queue
5. A user cannot update an image that is assigned to another user
6. Real-time updates for all connected users

---

## Technical Requirements

### Backend (Server)

#### Stack
- **Runtime:** Node.js 18+
- **Language:** TypeScript (strict mode)
- **Framework:** Express.js
- **Real-time:** Socket.io
- **Logging:** Winston or Pino
- **Validation:** Zod or Joi
- **Documentation:** Swagger/OpenAPI

#### Architecture - Separated Layers
```
src/
├── controllers/      # Route handlers
├── services/         # Business logic
├── repositories/     # Data access layer
├── models/           # TypeScript interfaces & types
├── middleware/       # Auth, error handling, logging
├── validators/       # Request validation schemas
├── socket/           # WebSocket event handlers
├── utils/            # Helper functions
├── config/           # Configuration management
└── app.ts            # Application entry point
```

#### API Endpoints
```
# Authentication
POST   /api/auth/login              - User login
POST   /api/auth/logout             - User logout
GET    /api/auth/me                 - Current user details

# Images - Core functionality
GET    /api/images/next             - Get next image for processing
POST   /api/images/:id/match        - Mark image as matched
POST   /api/images/:id/skip         - Skip to next image (return to queue)
GET    /api/images/:id              - Get specific image details
GET    /api/images/history          - History of images processed by user

# Queue & Stats
GET    /api/queue/status            - Queue status (waiting count, processing count)
GET    /api/stats                   - General system statistics
GET    /api/stats/user/:id          - Statistics for specific user

# System
GET    /api/health                  - Basic health check
GET    /api/health/ready            - Is system ready to accept requests
POST   /api/admin/reset             - Reset data to initial state (for testing)
POST   /api/admin/simulate-camera   - Simulate new image from camera

# Documentation
GET    /api/docs                    - Swagger UI
```

#### WebSocket Events (Socket.io)
```typescript
// Server -> Client events
'queue:updated'        - { waitingCount: number, processingCount: number }
'image:taken'          - { imageId: string, byUser: string }
'image:released'       - { imageId: string, reason: 'skipped' | 'timeout' }
'image:matched'        - { imageId: string, byUser: string }
'stats:updated'        - { totalMatched: number, totalProcessed: number }

// Client -> Server events
'subscribe:queue'      - Subscribe to queue updates
'unsubscribe:queue'    - Unsubscribe from updates
```

#### Error Response Format
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: ErrorCode;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}

// Error Codes
enum ErrorCode {
  // Authentication
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  SESSION_EXPIRED = 'SESSION_EXPIRED',

  // Images
  IMAGE_NOT_FOUND = 'IMAGE_NOT_FOUND',
  IMAGE_ALREADY_TAKEN = 'IMAGE_ALREADY_TAKEN',
  IMAGE_NOT_ASSIGNED_TO_USER = 'IMAGE_NOT_ASSIGNED_TO_USER',
  IMAGE_ALREADY_MATCHED = 'IMAGE_ALREADY_MATCHED',

  // Queue
  QUEUE_EMPTY = 'QUEUE_EMPTY',

  // Validation
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_IMAGE_ID = 'INVALID_IMAGE_ID',

  // System
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE'
}
```

#### Logging Format
```typescript
// Each log entry should include:
{
  timestamp: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  context: {
    requestId: string;
    userId?: string;
    action: string;
    duration?: number;
    metadata?: Record<string, any>;
  }
}

// Examples:
// INFO:  [req-123] User user1 requested next image
// INFO:  [req-123] Image img-456 assigned to user1 (took 12ms)
// WARN:  [req-124] User user2 attempted to match image img-456 owned by user1
// ERROR: [req-125] Failed to read images data file: ENOENT
```

#### Configuration (.env)
```bash
# Server
PORT=3000
NODE_ENV=development

# Timeouts (seconds)
IMAGE_PROCESSING_TIMEOUT=60
SESSION_TIMEOUT=3600

# Queue
MAX_QUEUE_SIZE=100
INITIAL_IMAGES_COUNT=20

# Logging
LOG_LEVEL=debug
LOG_FILE=./logs/app.log

# Features (for testing different scenarios)
ENABLE_WEBSOCKET=true
ENABLE_TIMEOUT_MECHANISM=true
```

---

### Frontend (Client)

#### Stack
- **Framework:** React 18+ with TypeScript
- **Build:** Vite
- **State Management:** Zustand
- **HTTP Client:** Axios
- **WebSocket:** socket.io-client
- **Styling:** CSS Modules or Tailwind (basic)

#### Structure
```
src/
├── components/
│   ├── common/           # Button, Card, Loading, ErrorMessage
│   ├── auth/             # LoginForm
│   ├── images/           # ImageViewer, ImageActions
│   └── stats/            # StatsPanel, QueueStatus
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   └── NotFoundPage.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useImages.ts
│   ├── useSocket.ts
│   └── useStats.ts
├── services/
│   ├── api.ts            # Axios instance & interceptors
│   ├── authService.ts
│   ├── imageService.ts
│   └── socketService.ts
├── stores/
│   ├── authStore.ts
│   ├── imageStore.ts
│   └── statsStore.ts
├── types/
│   └── index.ts          # Shared types (imported from shared/)
├── utils/
│   └── formatters.ts
├── App.tsx
└── main.tsx
```

#### Required Pages and Components

**1. Login Page (LoginPage)**
- Fields: username, password
- Login button
- Error message on failure
- Redirect to Dashboard after success

**2. Main Page (DashboardPage)**
- Header with username and logout button
- Display of current image for processing (or message "No images in queue")
- Action buttons:
  - "Matched" - mark as matched
  - "Skip" - move to next image
- Statistics panel:
  - Images in queue
  - Images currently being processed
  - Total matched today
  - Images I matched (current user)
- Countdown indicator for remaining processing time
- Real-time statistics updates

**3. Shared Components**
- Loading spinner
- Error message component
- Toast notifications (for real-time updates)

---

### Shared Types (shared/)
```typescript
// shared/types/index.ts

export interface User {
  id: string;
  username: string;
  displayName: string;
}

export interface FaceImage {
  id: string;
  filename: string;
  url: string;
  capturedAt: string;
  status: ImageStatus;
  assignedTo: string | null;
  assignedAt: string | null;
  matchedBy: string | null;
  matchedAt: string | null;
}

export enum ImageStatus {
  WAITING = 'waiting',
  PROCESSING = 'processing',
  MATCHED = 'matched'
}

export interface QueueStatus {
  waitingCount: number;
  processingCount: number;
  matchedTodayCount: number;
}

export interface UserStats {
  matchedCount: number;
  skippedCount: number;
  averageProcessingTime: number;
}

export interface SystemStats {
  totalImages: number;
  totalMatched: number;
  totalUsers: number;
  queueStatus: QueueStatus;
}

// API Response types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface MatchImageRequest {
  personName?: string;
  notes?: string;
}
```

---

### Mockup Data

#### data/images.json
```json
{
  "images": [
    {
      "id": "img-001",
      "filename": "capture_2024_001.jpg",
      "url": "/images/capture_2024_001.jpg",
      "capturedAt": "2024-01-15T08:30:00Z",
      "status": "waiting",
      "assignedTo": null,
      "assignedAt": null,
      "matchedBy": null,
      "matchedAt": null
    }
  ]
}
```
Create 20 additional images in the same format.

#### data/users.json
```json
{
  "users": [
    {
      "id": "user-001",
      "username": "david",
      "password": "1234",
      "displayName": "David Cohen"
    },
    {
      "id": "user-002",
      "username": "sarah",
      "password": "1234",
      "displayName": "Sarah Levi"
    },
    {
      "id": "user-003",
      "username": "admin",
      "password": "admin",
      "displayName": "System Admin"
    }
  ]
}
```

#### public/images/
- 20 placeholder images (can use generic images from placeholder services)

---

### Scripts (package.json)

#### Server
```json
{
  "scripts": {
    "dev": "tsx watch src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "reset": "tsx scripts/resetData.ts",
    "seed": "tsx scripts/seedData.ts",
    "simulate:camera": "tsx scripts/simulateCamera.ts",
    "logs:clear": "rm -rf logs/*.log"
  }
}
```

#### Client
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

#### Root (monorepo)
```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev -w server\" \"npm run dev -w client\"",
    "reset": "npm run reset -w server",
    "install:all": "npm install && npm install -w server && npm install -w client"
  }
}
```

---

### Docker Support

#### docker-compose.yml
```yaml
version: '3.8'

services:
  server:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - IMAGE_PROCESSING_TIMEOUT=60
    volumes:
      - ./server/logs:/app/logs
      - ./server/data:/app/data

  client:
    build: ./client
    ports:
      - "5173:5173"
    depends_on:
      - server
```

#### server/Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Important Code Guidelines

### 1. Testability (Critical!)
```typescript
// Correct - dependencies injected
class ImageService {
  constructor(
    private imageRepository: IImageRepository,
    private queueService: IQueueService,
    private logger: ILogger
  ) {}
}

// Incorrect - hardcoded dependencies
class ImageService {
  private imageRepository = new ImageRepository();
}
```

### 2. Interfaces for All Dependencies
```typescript
// repositories/interfaces.ts
export interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
  update(id: string, data: Partial<FaceImage>): Promise<FaceImage>;
}

// This enables easy mocking in tests
```

### 3. Centralized Error Handling
```typescript
// middleware/errorHandler.ts
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err.message, { stack: err.stack, requestId: req.id });

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
};
```

### 4. Request Validation
```typescript
// validators/imageValidators.ts
import { z } from 'zod';

export const matchImageSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid image ID format')
  }),
  body: z.object({
    personName: z.string().min(1).max(100).optional(),
    notes: z.string().max(500).optional()
  })
});
```

### 5. Logging for All Significant Actions
```typescript
async getNextImage(userId: string): Promise<FaceImage | null> {
  this.logger.info('User requesting next image', { userId });

  const image = await this.queueService.dequeue();

  if (!image) {
    this.logger.info('Queue is empty', { userId });
    return null;
  }

  this.logger.info('Image assigned to user', {
    userId,
    imageId: image.id
  });

  return image;
}
```

---

## What NOT to Include
- No real database needed (PostgreSQL, MongoDB, etc.)
- No real security needed (simple JWT is enough, no encryption)
- No elaborate design needed (basic readable CSS)
- No pre-written tests (that's the candidate's task!)
- No CI/CD pipeline

---

## Expected Output

### Running the Application
```bash
# Option 1: Manual
cd server && npm install && npm run dev
cd client && npm install && npm run dev

# Option 2: Docker
docker-compose up

# Option 3: Root scripts
npm run install:all
npm run dev
```

### URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- API Docs: http://localhost:3000/api/docs
- WebSocket: ws://localhost:3000

### Required File Structure
```
project/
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
│   │   ├── images.json
│   │   └── users.json
│   ├── logs/
│   │   └── .gitkeep
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   │   └── images/
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── shared/
│   └── types/
│       └── index.ts
├── docker-compose.yml
├── package.json
└── README.md
```

---

## README.md (Create at the End)
```markdown
# Face Recognition QA Test System

## Quick Start
npm run install:all
npm run dev

## Test Users
| Username | Password | Role  |
|----------|----------|-------|
| david    | 1234     | User  |
| sarah    | 1234     | User  |
| admin    | admin    | Admin |

## API Documentation
Visit http://localhost:3000/api/docs

## Useful Commands
- `npm run reset` - Reset all data to initial state
- `npm run simulate:camera` - Add a new image to queue

## Architecture Overview
[Simple architecture diagram]
```
