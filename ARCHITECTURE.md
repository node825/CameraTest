# Architecture Overview

This document provides a high-level overview of the Face Recognition QA System architecture.

## System Architecture

The Face Recognition QA System is a full-stack monorepo application designed for QA testing. It simulates a queue-based image processing workflow with real-time updates.

```
┌─────────────────────────────────────────────────────────────┐
│                         Client (React)                       │
│  ┌────────────┐  ┌────────────┐  ┌───────────────────────┐ │
│  │   Pages    │  │ Components │  │  State Management     │ │
│  │            │  │            │  │  (Zustand)            │ │
│  └────────────┘  └────────────┘  └───────────────────────┘ │
│         │                │                    │              │
│         └────────────────┴────────────────────┘              │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           │ HTTP (REST) / WebSocket
                           │
┌──────────────────────────┼───────────────────────────────────┐
│                          │                                   │
│                     Server (Node.js + Express)               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │               API Layer (Controllers)                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            Business Logic (Services)                    │ │
│  │  • AuthService  • ImageService  • QueueService          │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            Data Layer (Repositories)                    │ │
│  │  • UserRepository  • ImageRepository                    │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Data Storage (JSON Files)                  │ │
│  │  • users.json  • images.json                            │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          Real-time Communication (Socket.io)            │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript (strict mode)
- **Real-time**: Socket.io
- **Validation**: Zod
- **Logging**: Winston or Pino
- **API Docs**: Swagger/OpenAPI

### Frontend
- **Framework**: React 18+
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand
- **HTTP Client**: Axios
- **WebSocket Client**: socket.io-client

### Development
- **Monorepo**: npm workspaces
- **Code Quality**: ESLint + Prettier + Husky
- **Containerization**: Docker & Docker Compose

## Architecture Layers

### 1. Presentation Layer (Client)

**Responsibility**: User interface and user interaction

**Key Components**:
- **Pages**: High-level route components (LoginPage, DashboardPage)
- **Components**: Reusable UI components (ImageViewer, StatsPanel)
- **Hooks**: Custom React hooks for shared logic
- **Stores**: Zustand stores for state management
- **Services**: API communication layer

### 2. API Layer (Server - Controllers)

**Responsibility**: Handle HTTP requests and responses

**Key Components**:
- **Controllers**: Request handlers that coordinate services
- **Validators**: Request validation using Zod schemas
- **Middleware**: Authentication, error handling, logging

**Pattern**: Controllers delegate business logic to services

```typescript
// Controller only handles HTTP concerns
async assignImage(req: Request, res: Response) {
  const userId = req.user.id;
  const image = await this.imageService.assignToUser(userId);
  return res.json({ success: true, data: image });
}
```

### 3. Business Logic Layer (Server - Services)

**Responsibility**: Core application logic and business rules

**Key Services**:
- **AuthService**: Authentication and session management
- **ImageService**: Image processing operations
- **QueueService**: Queue management and assignment logic
- **StatsService**: Statistics calculation

**Pattern**: Services use dependency injection for testability

```typescript
class QueueService {
  constructor(
    private imageRepository: IImageRepository,
    private logger: ILogger
  ) {}
}
```

### 4. Data Access Layer (Server - Repositories)

**Responsibility**: Data persistence and retrieval

**Key Repositories**:
- **UserRepository**: User data operations
- **ImageRepository**: Image data operations

**Pattern**: Interface-based design for easy mocking

```typescript
interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
  update(id: string, data: Partial<FaceImage>): Promise<FaceImage>;
}
```

### 5. Real-time Communication Layer

**Responsibility**: WebSocket event management

**Events**:
- `image:assigned` - Image assigned to user
- `image:matched` - Image marked as matched
- `queue:updated` - Queue status changed
- `user:active` - User activity update

## Key Design Patterns

### 1. Dependency Injection

All services receive dependencies through constructor:

```typescript
// Easy to test - can inject mocks
class ImageService {
  constructor(
    private imageRepository: IImageRepository,
    private queueService: IQueueService,
    private logger: ILogger
  ) {}
}
```

### 2. Repository Pattern

Data access is abstracted behind interfaces:

```typescript
interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
}

class ImageRepository implements IImageRepository {
  // JSON file implementation
}
```

### 3. Service Layer Pattern

Business logic is separated from HTTP concerns:

```typescript
// Controller
router.post('/images/next', async (req, res) => {
  const image = await imageService.getNext(req.user.id);
  res.json({ success: true, data: image });
});

// Service contains the actual logic
class ImageService {
  async getNext(userId: string): Promise<FaceImage | null> {
    // Business logic here
  }
}
```

### 4. Error Handling Pattern

Custom error classes with consistent API responses:

```typescript
class QueueEmptyError extends Error {
  constructor() {
    super('No images available in queue');
    this.name = 'QueueEmptyError';
  }
}

// All errors result in consistent format
{
  success: false,
  error: {
    code: 'QUEUE_EMPTY',
    message: 'No images available in queue'
  },
  timestamp: '2026-02-09T10:30:00.000Z'
}
```

## Data Flow

### 1. User Login Flow

```
Client                 Server
  │                      │
  │   POST /auth/login   │
  ├─────────────────────>│
  │                      │ AuthService.login()
  │                      │ UserRepository.findByUsername()
  │                      │ Generate JWT token
  │                      │
  │   { token, user }    │
  │<─────────────────────┤
  │                      │
```

### 2. Image Assignment Flow

```
Client                 Server                  WebSocket
  │                      │                         │
  │  POST /images/next   │                         │
  ├─────────────────────>│                         │
  │                      │ ImageService.getNext()  │
  │                      │ QueueService.dequeue()  │
  │                      │ ImageRepository.update()│
  │                      │                         │
  │   { image }          │                         │
  │<─────────────────────┤                         │
  │                      │                         │
  │                      │ emit('image:assigned')  │
  │                      ├────────────────────────>│
  │                      │                         │
  │                  Broadcast to all clients      │
  │<─────────────────────────────────────────────┤
  │                      │                         │
```

### 3. Image Timeout Flow

```
Server (Background)          WebSocket
  │                             │
  │ checkTimeouts() [periodic]  │
  │ Find images > 60s           │
  │ Reset to WAITING            │
  │ ImageRepository.update()    │
  │                             │
  │ emit('queue:updated')       │
  ├────────────────────────────>│
  │                             │
       Broadcast to all clients
```

## Scalability Considerations

### Current Implementation (Simple)

- JSON file storage (users.json, images.json)
- In-memory session management
- Simple JWT authentication
- Single server instance

### Future Scalability Options

If this system were to be scaled for production:

1. **Database**: Replace JSON files with PostgreSQL or MongoDB
2. **Session Store**: Use Redis for distributed sessions
3. **Message Queue**: Add Redis/RabbitMQ for background jobs
4. **Load Balancing**: Multiple server instances behind load balancer
5. **WebSocket Scaling**: Use Redis adapter for Socket.io

**Note**: These are NOT implemented - the current design is intentionally simple for QA testing purposes.

## Security Considerations

### Current Implementation

- Simple JWT authentication
- Password stored in plain text (JSON file)
- No rate limiting
- No HTTPS enforcement

### Production Recommendations

If this were a production system:

1. **Authentication**: OAuth 2.0 or OpenID Connect
2. **Password Storage**: bcrypt or Argon2 hashing
3. **Rate Limiting**: Implement rate limiting middleware
4. **HTTPS**: Enforce HTTPS in production
5. **Input Validation**: Comprehensive validation (already using Zod)
6. **CORS**: Properly configured CORS policies

**Note**: Security is intentionally simplified for QA testing purposes.

## Testing Strategy

### Backend Testing

- **Unit Tests**: Test individual services and utilities
- **Integration Tests**: Test API endpoints with Supertest
- **Repository Tests**: Test data access layer

### Frontend Testing

- **Unit Tests**: Test utility functions and hooks
- **Component Tests**: Test React components with React Testing Library
- **E2E Tests**: Test full user flows with Playwright

### Testing Infrastructure Provided

The project includes testing frameworks but **no pre-written tests**. Writing comprehensive tests is part of the QA assessment.

## Detailed Documentation

For more detailed information, see:

- [Backend Architecture](docs/architecture/backend.md)
- [Frontend Architecture](docs/architecture/frontend.md)
- [Data Flow Diagrams](docs/architecture/data-flow.md)
- [API Documentation](docs/api/README.md)

---

This architecture balances professional development practices with simplicity appropriate for a QA testing environment.
