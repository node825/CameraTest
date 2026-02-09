# Architecture Overview

This document provides a high-level overview of the Face Recognition QA System architecture.

## System Architecture

The Face Recognition QA System is a full-stack web application built using a monorepo structure with three main packages:

```
┌─────────────────────────────────────────────────────────┐
│                    Client (React)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Pages   │  │Components│  │  Hooks   │             │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘             │
│       │             │              │                    │
│  ┌────▼─────────────▼──────────────▼─────┐             │
│  │         State Management (Zustand)     │             │
│  └────┬───────────────────────────────┬───┘             │
│       │                               │                 │
│  ┌────▼─────┐                    ┌────▼─────┐          │
│  │   HTTP   │                    │WebSocket │          │
│  │  (Axios) │                    │(Socket.io)│         │
│  └────┬─────┘                    └────┬─────┘          │
└───────┼──────────────────────────────┼────────────────┘
        │                               │
        │  REST API                     │  Real-time Events
        │                               │
┌───────▼───────────────────────────────▼────────────────┐
│                    Server (Node.js)                     │
│  ┌─────────────────────────────────────────────┐       │
│  │            Express + Socket.io              │       │
│  └─────────┬─────────────────────┬─────────────┘       │
│            │                     │                      │
│     ┌──────▼──────┐       ┌──────▼──────┐              │
│     │ Controllers │       │   Socket    │              │
│     │             │       │   Handler   │              │
│     └──────┬──────┘       └──────┬──────┘              │
│            │                     │                      │
│     ┌──────▼──────────────────────▼──────┐             │
│     │          Services Layer            │             │
│     │  ┌────────┐  ┌────────┐  ┌──────┐ │             │
│     │  │ Queue  │  │  Auth  │  │Stats │ │             │
│     │  │Service │  │Service │  │Svc   │ │             │
│     │  └────┬───┘  └───┬────┘  └───┬──┘ │             │
│     └───────┼──────────┼───────────┼────┘             │
│             │          │           │                   │
│     ┌───────▼──────────▼───────────▼────┐             │
│     │       Repositories Layer          │             │
│     │  ┌──────────┐    ┌──────────┐     │             │
│     │  │  Image   │    │   User   │     │             │
│     │  │   Repo   │    │   Repo   │     │             │
│     │  └─────┬────┘    └─────┬────┘     │             │
│     └────────┼───────────────┼──────────┘             │
│              │               │                         │
│     ┌────────▼───────────────▼──────────┐             │
│     │      Data Storage (JSON Files)    │             │
│     │   ┌───────────┐  ┌──────────┐     │             │
│     │   │images.json│  │users.json│     │             │
│     │   └───────────┘  └──────────┘     │             │
│     └────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              Shared Package (Types)                     │
│  ┌──────────────────────────────────────────────────┐  │
│  │    TypeScript Type Definitions & Constants       │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Key Components

### Frontend (Client)

**Technology**: React 18 + TypeScript + Vite

**Key Responsibilities**:
- User interface and interaction
- WebSocket connection management
- State management with Zustand
- Real-time updates display

**Main Features**:
- Login/logout functionality
- Image queue visualization
- Image processing interface (match/not match/skip)
- Real-time statistics dashboard
- Countdown timer for timeout management

### Backend (Server)

**Technology**: Node.js 18 + Express + Socket.io + TypeScript

**Key Responsibilities**:
- RESTful API endpoints
- WebSocket event broadcasting
- Business logic and queue management
- User authentication (JWT)
- Data persistence (JSON files)

**Main Features**:
- Queue-based image assignment
- Timeout management (auto-return to queue)
- User session management
- Statistics calculation
- Real-time event broadcasting

### Shared Package

**Technology**: TypeScript

**Key Responsibilities**:
- Type definitions shared between client and server
- Constants and enums
- API request/response interfaces
- WebSocket event types

## Architectural Patterns

### 1. Layered Architecture (Backend)

The backend follows a strict layered architecture:

```
Controllers → Services → Repositories → Data
```

**Benefits**:
- Clear separation of concerns
- Easy to test (dependency injection)
- Maintainable and scalable
- Business logic isolated from data access

### 2. Repository Pattern (Backend)

All data access goes through repository interfaces:

```typescript
interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
  update(id: string, data: UpdateImageData): Promise<FaceImage>;
  // ...
}
```

**Benefits**:
- Abstraction over data storage
- Easy to swap implementations (JSON → Database)
- Testable with mocks

### 3. Dependency Injection (Backend)

Services receive dependencies via constructor:

```typescript
class QueueService {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly logger: ILogger
  ) {}
}
```

**Benefits**:
- Loose coupling
- Easy to test with mocks
- Flexible configuration

### 4. State Management (Frontend)

Zustand stores manage client state:

```typescript
// Separate stores for different concerns
- authStore: User authentication state
- imageStore: Current image and queue state
- statsStore: Statistics data
```

**Benefits**:
- Simple API
- No boilerplate
- TypeScript-first
- Easy to test

### 5. Real-time Communication

WebSocket (Socket.io) for bidirectional real-time updates:

**Server → Client Events**:
- `image:assigned` - Image assigned to user
- `image:processed` - Image processing completed
- `queue:updated` - Queue status changed
- `image:timeout` - Image timed out
- `stats:updated` - Statistics changed

**Benefits**:
- Instant UI updates
- Multi-user coordination
- Live queue status

## Data Flow

### Request/Response Flow

```
User Action → Component → Service → API Call → Server
                 ↓                                ↓
             Update UI ← Response ← Process ← Validate
```

### WebSocket Event Flow

```
State Change → Service → Emit Event → Socket.io → All Clients
                                                        ↓
                                              Update Stores → Re-render
```

## Core Features

### 1. Queue Management

**Flow**:
1. User requests next image
2. Server finds oldest waiting image
3. Assigns image to user with timestamp
4. Returns image to client
5. Starts timeout countdown
6. If not processed within timeout, returns to queue

**Key Files**:
- `server/src/services/queueService.ts` - Core queue logic
- `server/src/repositories/imageRepository.ts` - Image data access
- `client/src/hooks/useImages.ts` - Client-side image operations

### 2. Authentication

**Flow**:
1. User submits credentials
2. Server validates against users.json
3. Generates JWT token
4. Returns token and user info
5. Client stores token in localStorage
6. Token sent with every request

**Key Files**:
- `server/src/services/authService.ts` - Authentication logic
- `server/src/middleware/auth.ts` - Token validation
- `client/src/stores/authStore.ts` - Auth state management

### 3. Real-time Updates

**Flow**:
1. User performs action (match, skip, etc.)
2. Server updates data
3. Server emits WebSocket event
4. All connected clients receive event
5. Clients update local state
6. UI automatically re-renders

**Key Files**:
- `server/src/socket/socketHandler.ts` - WebSocket event handling
- `client/src/services/socketService.ts` - WebSocket connection
- `client/src/hooks/useSocket.ts` - Event listener management

### 4. Statistics Tracking

**Computed Metrics**:
- Per-user statistics (processed count, average time)
- System-wide statistics (queue status, total processed)
- Real-time active user tracking

**Key Files**:
- `server/src/services/statsService.ts` - Statistics calculation
- `client/src/stores/statsStore.ts` - Statistics state

## Technology Stack

### Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| Node.js | Runtime | 18+ |
| Express | Web framework | 4.18+ |
| Socket.io | WebSocket library | 4.6+ |
| TypeScript | Type safety | 5.3+ |
| Winston | Logging | 3.11+ |
| Zod | Validation | 3.22+ |
| JWT | Authentication | 9.0+ |

### Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| React | UI framework | 18.2+ |
| Vite | Build tool | 5.0+ |
| Zustand | State management | 4.5+ |
| Axios | HTTP client | 1.6+ |
| Socket.io Client | WebSocket | 4.6+ |
| TypeScript | Type safety | 5.3+ |
| Tailwind CSS | Styling | 3.4+ |

### DevOps

| Technology | Purpose | Version |
|------------|---------|---------|
| Docker | Containerization | 20.10+ |
| Docker Compose | Orchestration | 2.0+ |
| nginx | Web server | Latest |

## Security Considerations

### Authentication

- JWT-based authentication
- Token expiration (24h default)
- Password storage (hashed in production)
- Protected API endpoints

### Network Security

- CORS configuration
- Helmet.js security headers
- HTTPS in production
- WebSocket authentication

### Data Protection

- Input validation (Zod schemas)
- SQL injection prevention (no SQL, but good practice)
- XSS prevention (React escaping)

## Scalability Considerations

### Current Limitations

- JSON file storage (not suitable for high load)
- Single server instance (no horizontal scaling)
- No caching layer
- No queue persistence

### Scaling Path

For production deployment:

1. **Database**: Replace JSON files with PostgreSQL/MongoDB
2. **Caching**: Add Redis for session storage and caching
3. **Load Balancing**: Add nginx/HAProxy for multiple instances
4. **WebSocket**: Use Socket.io Redis adapter for multi-server
5. **File Storage**: Move images to S3/CDN
6. **Monitoring**: Add APM and metrics collection

## Error Handling

### Backend

- Custom error classes with error codes
- Centralized error handler middleware
- Structured error responses
- Comprehensive error logging

### Frontend

- Error boundaries for React components
- Toast notifications for user errors
- Retry logic for failed requests
- Graceful WebSocket reconnection

## Logging Strategy

### Server Logging

- Request/response logging
- Error logging with stack traces
- Business event logging (image assigned, processed)
- Performance metrics logging

### Client Logging

- Console logging in development
- Error reporting to server (could be added)
- User action tracking

## Testing Strategy

### Backend Testing

- Unit tests for services and utilities
- Integration tests for API endpoints
- WebSocket event testing
- Repository mocking

### Frontend Testing

- Component unit tests
- Hook testing
- E2E tests with Playwright
- User flow testing

See [Testing Guide](../development/testing.md) for details.

## Deployment Architecture

### Development

```
Local Machine
├── Server (port 3000)
├── Client (port 5173)
└── WebSocket (port 3000)
```

### Docker Production

```
Docker Compose
├── Server Container (Node.js)
│   └── Port 3000 (internal)
└── Client Container (nginx)
    ├── Port 80 (external)
    └── Proxy to Server
```

See [Deployment Guide](../development/deployment.md) for details.

## Related Documentation

- [Backend Architecture](./backend.md) - Detailed backend architecture
- [Frontend Architecture](./frontend.md) - Detailed frontend architecture
- [Data Flow](./data-flow.md) - Request/response flows and WebSocket events
- [API Documentation](../api/README.md) - API endpoint documentation
