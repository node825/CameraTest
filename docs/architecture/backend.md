# Backend Architecture

This document details the architecture and design patterns of the server-side application.

## Overview

The backend is a Node.js + Express + Socket.io application built with TypeScript, following a layered architecture pattern with dependency injection.

## Architecture Layers

```
┌─────────────────────────────────────────────────┐
│          Presentation Layer                     │
│  ┌────────────┐         ┌─────────────┐        │
│  │Controllers │         │  Socket     │        │
│  │   (REST)   │         │  Handlers   │        │
│  └─────┬──────┘         └──────┬──────┘        │
└────────┼────────────────────────┼───────────────┘
         │                        │
┌────────▼────────────────────────▼───────────────┐
│          Business Logic Layer                   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐         │
│  │  Queue  │  │  Auth   │  │  Stats  │         │
│  │ Service │  │ Service │  │ Service │         │
│  └────┬────┘  └────┬────┘  └────┬────┘         │
└───────┼────────────┼────────────┼──────────────┘
        │            │            │
┌───────▼────────────▼────────────▼──────────────┐
│          Data Access Layer                     │
│  ┌──────────┐         ┌──────────┐             │
│  │  Image   │         │   User   │             │
│  │   Repo   │         │   Repo   │             │
│  └─────┬────┘         └─────┬────┘             │
└────────┼────────────────────┼───────────────────┘
         │                    │
┌────────▼────────────────────▼───────────────────┐
│          Data Storage Layer                     │
│  ┌───────────────┐   ┌──────────────┐          │
│  │ images.json   │   │ users.json   │          │
│  └───────────────┘   └──────────────┘          │
└─────────────────────────────────────────────────┘
```

## Core Components

### 1. Application Entry Point

**File**: `server/src/app.ts`

The main application class that orchestrates the entire backend system.

**Responsibilities**:
- Initialize Express app and HTTP server
- Configure middleware (CORS, security, compression)
- Setup dependency injection container
- Initialize Socket.io server
- Configure routes
- Setup error handling
- Manage graceful shutdown

**Key Features**:
```typescript
class App {
  private app: Application;
  private httpServer: http.Server;
  private socketHandler: SocketHandler;

  constructor() {
    this.setupMiddleware();
    const services = this.setupDependencies();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  start(): void {
    // Start HTTP and WebSocket servers
    // Setup graceful shutdown handlers
  }
}
```

### 2. Configuration Management

**File**: `server/src/config/index.ts`

Centralized configuration using environment variables.

**Configuration Sections**:
- Server settings (port, host)
- CORS settings
- JWT authentication
- Queue parameters (timeout, max size)
- Logging configuration
- Data file paths

**Features**:
- Type-safe configuration interface
- Environment variable validation
- Default values for development
- Helper functions (isProduction, isDevelopment)

### 3. Middleware

#### Request Logger

**File**: `server/src/middleware/requestLogger.ts`

Logs all incoming HTTP requests.

**Logs**:
- HTTP method and path
- Response status code
- Response time
- Request ID (for tracing)

#### Authentication Middleware

**File**: `server/src/middleware/auth.ts`

Validates JWT tokens for protected routes.

**Process**:
1. Extract token from Authorization header
2. Verify token signature
3. Check token expiration
4. Attach user info to request object
5. Pass to next middleware or reject

#### Error Handler

**File**: `server/src/middleware/errorHandler.ts`

Centralized error handling for all routes.

**Features**:
- Catches all thrown errors
- Maps custom errors to HTTP status codes
- Returns consistent error responses
- Logs error details
- Hides internal errors in production

#### Request Validator

**File**: `server/src/middleware/validateRequest.ts`

Validates request body using Zod schemas.

**Process**:
1. Parse request body against schema
2. Return validation errors if invalid
3. Continue to controller if valid

## Business Logic Layer

### Service Layer

Services contain the core business logic and orchestrate between repositories.

#### QueueService

**File**: `server/src/services/queueService.ts`

**Core Responsibilities**:
- Manage image queue (FIFO)
- Assign images to users
- Handle timeout logic
- Process image submissions (match/not match/skip)
- Return images to queue on timeout

**Key Methods**:

```typescript
class QueueService {
  // Get next waiting image and assign to user
  async getNextImage(userId: string): Promise<FaceImage>

  // Submit processing result
  async submitResult(
    imageId: string,
    userId: string,
    result: 'matched' | 'not_matched'
  ): Promise<FaceImage>

  // Skip an image
  async skipImage(imageId: string, userId: string): Promise<FaceImage>

  // Get current queue status
  async getQueueStatus(): Promise<QueueStatus>

  // Reset timed out images (called periodically)
  async resetTimedOutImages(): Promise<number>

  // Get user's currently assigned image
  async getUserAssignedImage(userId: string): Promise<FaceImage | null>
}
```

**Business Rules**:
- Images are assigned in FIFO order
- Only one image per user at a time
- Images timeout after 60 seconds (configurable)
- Timed out images return to queue automatically
- Completed images are never reassigned

#### AuthService

**File**: `server/src/services/authService.ts`

**Core Responsibilities**:
- User authentication
- JWT token generation
- Password validation
- Session management

**Key Methods**:

```typescript
class AuthService {
  // Authenticate user and return token
  async login(username: string, password: string): Promise<LoginResponse>

  // Verify JWT token
  async verifyToken(token: string): Promise<IJwtPayload>

  // Get user by ID
  async getUserById(userId: string): Promise<User>
}
```

#### ImageService

**File**: `server/src/services/imageService.ts`

**Core Responsibilities**:
- Image management operations
- Image CRUD operations
- Image metadata handling

**Key Methods**:

```typescript
class ImageService {
  // Get image by ID
  async getImageById(imageId: string): Promise<FaceImage>

  // Get all images
  async getAllImages(): Promise<FaceImage[]>

  // Create new image
  async createImage(data: CreateImageData): Promise<FaceImage>
}
```

#### StatsService

**File**: `server/src/services/statsService.ts`

**Core Responsibilities**:
- Calculate user statistics
- Calculate system statistics
- Track processing times
- Generate reports

**Key Methods**:

```typescript
class StatsService {
  // Get statistics for a user
  async getUserStats(userId: string): Promise<UserStats>

  // Get system-wide statistics
  async getSystemStats(): Promise<SystemStats>

  // Get all user statistics
  async getAllUserStats(): Promise<UserStats[]>
}
```

## Data Access Layer

### Repository Pattern

Repositories abstract data access and provide a clean interface for data operations.

#### IImageRepository Interface

**File**: `server/src/repositories/interfaces.ts`

```typescript
interface IImageRepository {
  findAll(): Promise<FaceImage[]>;
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
  findProcessing(): Promise<FaceImage[]>;
  findByAssignedUser(userId: string): Promise<FaceImage[]>;
  findByStatus(status: ImageStatus): Promise<FaceImage[]>;
  create(data: CreateImageData): Promise<FaceImage>;
  update(id: string, data: UpdateImageData): Promise<FaceImage>;
  delete(id: string): Promise<void>;
  resetAll(): Promise<void>;
}
```

#### ImageRepository Implementation

**File**: `server/src/repositories/imageRepository.ts`

**Implementation Details**:
- Reads/writes to `server/data/images.json`
- In-memory caching for performance
- Synchronous file writes for data consistency
- Generates unique IDs for new images
- Validates data before persistence

**Key Features**:
- Thread-safe file operations
- Automatic timestamp management
- Data validation
- Error handling

#### IUserRepository Interface

**File**: `server/src/repositories/interfaces.ts`

```typescript
interface IUserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  delete(id: string): Promise<void>;
}
```

#### UserRepository Implementation

**File**: `server/src/repositories/userRepository.ts`

Similar to ImageRepository but for user data.

## Presentation Layer

### Controllers

Controllers handle HTTP requests and responses, delegating business logic to services.

#### AuthController

**File**: `server/src/controllers/authController.ts`

**Endpoints**:
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

**Responsibilities**:
- Request validation
- Call auth service
- Format responses
- Handle errors

#### ImageController

**File**: `server/src/controllers/imageController.ts`

**Endpoints**:
- `POST /api/images/next` - Get next image from queue
- `POST /api/images/:id/submit` - Submit processing result
- `POST /api/images/:id/skip` - Skip image
- `GET /api/images/:id` - Get image by ID
- `GET /api/images` - Get all images

**Responsibilities**:
- Extract request parameters
- Call queue/image services
- Emit WebSocket events
- Return responses

#### StatsController

**File**: `server/src/controllers/statsController.ts`

**Endpoints**:
- `GET /api/stats/user/:userId` - Get user statistics
- `GET /api/stats/system` - Get system statistics

**Responsibilities**:
- Call stats service
- Format statistics data
- Cache results (optional)

#### SystemController

**File**: `server/src/controllers/systemController.ts`

**Endpoints**:
- `GET /api/system/health` - Health check
- `POST /api/system/reset` - Reset system data

**Responsibilities**:
- System health monitoring
- Data reset operations
- Admin functions

### Routing

**File**: `server/src/routes/routes.ts`

Defines all API routes and applies middleware.

**Route Structure**:
```
/api
  /auth
    POST /login
    POST /logout
    GET /me
  /images
    POST /next [auth]
    POST /:id/submit [auth]
    POST /:id/skip [auth]
    GET /:id [auth]
    GET / [auth]
  /stats
    GET /user/:userId [auth]
    GET /system [auth]
  /system
    GET /health
    POST /reset [auth, admin]
```

## Real-time Communication

### SocketHandler

**File**: `server/src/socket/socketHandler.ts`

Manages WebSocket connections using Socket.io.

**Features**:
- JWT authentication for WebSocket connections
- User connection tracking
- Room management
- Event broadcasting

**Events Emitted**:

```typescript
// To specific user
'image:assigned' - Image assigned to user

// To all users
'image:processed' - Image processing completed
'queue:updated' - Queue status changed
'user:connected' - User connected
'user:disconnected' - User disconnected
'stats:updated' - Statistics updated
'image:timeout' - Image timed out
```

**Connection Flow**:
1. Client connects with JWT token in handshake
2. Server validates token
3. Server stores connection (userId -> socketId mapping)
4. Client receives connection acknowledgment
5. Client can emit/receive events
6. On disconnect, server cleans up connection

## Error Handling

### Custom Error Classes

**File**: `server/src/models/errors.ts`

All errors extend `AppError` base class:

```typescript
class AppError extends Error {
  code: ErrorCode;
  statusCode: number;
  details?: Record<string, unknown>;
}
```

**Error Categories**:

1. **Authentication Errors**: InvalidCredentialsError, UnauthorizedError, TokenExpiredError
2. **Resource Errors**: UserNotFoundError, ImageNotFoundError, PersonNotFoundError
3. **Queue Errors**: QueueEmptyError, ImageAlreadyAssignedError, UserAlreadyProcessingError
4. **Validation Errors**: InvalidInputError, MissingRequiredFieldError
5. **System Errors**: InternalServerError, DatabaseError, TimeoutError

### Error Response Format

All errors return consistent JSON format:

```json
{
  "success": false,
  "error": {
    "code": "QUEUE_EMPTY",
    "message": "No images available in queue",
    "details": {}
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Validation

**File**: `server/src/validators/schemas.ts`

Uses Zod for runtime type validation:

```typescript
// Login request validation
const loginSchema = z.object({
  username: z.string().min(1).max(50),
  password: z.string().min(1),
});

// Image action validation
const imageActionSchema = z.object({
  action: z.enum(['match', 'not_match', 'skip']),
  personName: z.string().optional(),
});
```

## Logging

**File**: `server/src/utils/logger.ts`

Uses Winston for structured logging.

**Log Levels**:
- `error` - Error messages with stack traces
- `warn` - Warning messages
- `info` - Informational messages
- `debug` - Debug information (development only)

**Log Destinations**:
- Console (formatted, colorized)
- File (`combined.log` - all logs)
- File (`error.log` - errors only)

**Log Format**:
```json
{
  "level": "info",
  "message": "Image assigned to user",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "metadata": {
    "imageId": "img-123",
    "userId": "user-456"
  }
}
```

## Dependency Injection

The application uses constructor-based dependency injection:

```typescript
// Service receives dependencies via constructor
class QueueService {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly logger: ILogger
  ) {}
}

// Dependencies injected during app initialization
const imageRepository = new ImageRepository();
const queueService = new QueueService(imageRepository, logger);
```

**Benefits**:
- Loose coupling
- Easy to test (mock dependencies)
- Clear dependency graph
- Flexible configuration

## Testing Considerations

The architecture is designed for testability:

1. **Interface-based design** - Easy to mock repositories
2. **Dependency injection** - Easy to inject test dependencies
3. **Pure functions** - Utilities are stateless and testable
4. **Layered architecture** - Test each layer independently

See [Testing Guide](../development/testing.md) for details.

## Performance Considerations

### Current Implementation

- In-memory data caching (repositories)
- Synchronous file I/O (simple, but not scalable)
- No database connection pooling (not applicable)
- No caching layer (Redis, etc.)

### Scaling Recommendations

For production deployment:

1. **Replace JSON files** with proper database (PostgreSQL/MongoDB)
2. **Add caching layer** (Redis) for queue status and statistics
3. **Implement database connection pooling**
4. **Add request rate limiting**
5. **Implement horizontal scaling** with load balancer
6. **Use Redis adapter** for Socket.io multi-server support

## Security

### Implemented Security Measures

1. **Helmet.js** - Security headers
2. **CORS** - Cross-origin request filtering
3. **JWT** - Token-based authentication
4. **Input validation** - Zod schemas
5. **Error sanitization** - Hide internal errors
6. **Rate limiting** (recommended, not implemented)

### Security Best Practices

- Use strong JWT secrets in production
- Enable HTTPS
- Validate all user input
- Sanitize error messages
- Implement rate limiting
- Add request size limits
- Use security headers

## Related Documentation

- [Architecture Overview](./overview.md) - System architecture overview
- [Frontend Architecture](./frontend.md) - Client-side architecture
- [Data Flow](./data-flow.md) - Request/response flows
- [API Documentation](../api/README.md) - API endpoint details
