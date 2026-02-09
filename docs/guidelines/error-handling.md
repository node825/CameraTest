# Error Handling Guidelines

This document describes error handling patterns and best practices for the Face Recognition QA System.

## Error Handling Philosophy

1. **Predictable** - Errors should be consistent and expected
2. **Informative** - Error messages should be clear and actionable
3. **Graceful** - System should handle errors without crashing
4. **User-Friendly** - Show helpful messages to users
5. **Logged** - All errors should be logged for debugging

## Backend Error Handling

### Error Class Hierarchy

All custom errors extend the `AppError` base class.

**File**: `server/src/models/errors.ts`

```typescript
class AppError extends Error {
  public readonly code: ErrorCode | string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    code: ErrorCode | string,
    statusCode: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

### Error Categories

#### 1. Authentication Errors (401)

**InvalidCredentialsError**
```typescript
throw new InvalidCredentialsError();
// Response: 401 with code "INVALID_CREDENTIALS"
```

**UnauthorizedError**
```typescript
throw new UnauthorizedError('Authentication required');
// Response: 401 with code "UNAUTHORIZED"
```

**TokenExpiredError**
```typescript
throw new TokenExpiredError();
// Response: 401 with code "TOKEN_EXPIRED"
```

**Usage Example**:
```typescript
// authService.ts
async login(username: string, password: string): Promise<LoginResponse> {
  const user = await this.userRepository.findByUsername(username);

  if (!user || user.password !== password) {
    throw new InvalidCredentialsError();
  }

  // Generate token and return
}
```

#### 2. Resource Not Found Errors (404)

**UserNotFoundError**
```typescript
throw new UserNotFoundError(userId);
// Response: 404 with code "USER_NOT_FOUND"
```

**ImageNotFoundError**
```typescript
throw new ImageNotFoundError(imageId);
// Response: 404 with code "IMAGE_NOT_FOUND"
```

**Usage Example**:
```typescript
// imageService.ts
async getImageById(imageId: string): Promise<FaceImage> {
  const image = await this.imageRepository.findById(imageId);

  if (!image) {
    throw new ImageNotFoundError(imageId);
  }

  return image;
}
```

#### 3. Queue Errors (404/409)

**QueueEmptyError**
```typescript
throw new QueueEmptyError();
// Response: 404 with code "QUEUE_EMPTY"
```

**ImageAlreadyAssignedError**
```typescript
throw new ImageAlreadyAssignedError(imageId, userId);
// Response: 409 with code "IMAGE_ALREADY_ASSIGNED"
```

**UserAlreadyProcessingError**
```typescript
throw new UserAlreadyProcessingError(userId, imageId);
// Response: 409 with code "USER_ALREADY_PROCESSING"
```

**Usage Example**:
```typescript
// queueService.ts
async getNextImage(userId: string): Promise<FaceImage> {
  // Check if user already has an image
  const existingImage = await this.getUserAssignedImage(userId);
  if (existingImage) {
    throw new UserAlreadyProcessingError(userId, existingImage.id);
  }

  // Get waiting images
  const waitingImages = await this.imageRepository.findWaiting();
  if (waitingImages.length === 0) {
    throw new QueueEmptyError();
  }

  // Assign and return
  return this.assignImageToUser(waitingImages[0], userId);
}
```

#### 4. Validation Errors (400)

**InvalidInputError**
```typescript
throw new InvalidInputError(
  'Invalid action',
  { action, allowedActions: ['match', 'not_match', 'skip'] }
);
// Response: 400 with code "INVALID_INPUT"
```

**MissingRequiredFieldError**
```typescript
throw new MissingRequiredFieldError('personName');
// Response: 400 with code "MISSING_REQUIRED_FIELD"
```

**Usage with Zod**:
```typescript
// validateRequest middleware
import { z } from 'zod';

const schema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

try {
  const data = schema.parse(req.body);
} catch (error) {
  throw new InvalidInputError(
    'Validation failed',
    { errors: error.errors }
  );
}
```

#### 5. System Errors (500)

**InternalServerError**
```typescript
throw new InternalServerError('Failed to process image');
// Response: 500 with code "INTERNAL_SERVER_ERROR"
```

**DatabaseError**
```typescript
throw new DatabaseError('Failed to read data file', { path: filePath });
// Response: 500 with code "DATABASE_ERROR"
```

**TimeoutError**
```typescript
throw new TimeoutError('Operation timed out');
// Response: 408 with code "TIMEOUT_ERROR"
```

### Error Handler Middleware

**File**: `server/src/middleware/errorHandler.ts`

Centralized error handling for all routes.

```typescript
export const errorHandler = (logger: ILogger) => {
  return (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    // Log error
    logger.error('Error occurred', {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });

    // Handle AppError instances
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        success: false,
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Handle unknown errors (hide details in production)
    const isDev = process.env.NODE_ENV === 'development';
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: isDev ? err.message : 'An internal error occurred',
        details: isDev ? { stack: err.stack } : undefined,
      },
      timestamp: new Date().toISOString(),
    });
  };
};
```

### Controller Error Handling

Controllers should let errors bubble up to the error handler:

```typescript
// imageController.ts
async getNextImage(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const image = await this.queueService.getNextImage(userId);
    const queueStatus = await this.queueService.getQueueStatus();

    res.json({
      success: true,
      data: { image, queueStatus },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error); // Pass to error handler
  }
}
```

### Service Error Handling

Services should throw appropriate errors:

```typescript
// queueService.ts
async submitResult(
  imageId: string,
  userId: string,
  result: 'matched' | 'not_matched'
): Promise<FaceImage> {
  const image = await this.imageRepository.findById(imageId);

  if (!image) {
    throw new ImageNotFoundError(imageId);
  }

  if (image.assignedTo !== userId) {
    throw new InvalidOperationError(
      'Cannot submit result for image not assigned to you'
    );
  }

  if (image.status !== ImageStatus.PROCESSING) {
    throw new InvalidOperationError(
      'Cannot submit result for image not in processing state'
    );
  }

  // Update image
  return this.imageRepository.update(imageId, {
    status: result === 'matched' ? ImageStatus.MATCHED : ImageStatus.NOT_MATCHED,
    result,
    processedAt: getCurrentTimestamp(),
    processedBy: userId,
  });
}
```

### Repository Error Handling

Repositories should handle file system errors:

```typescript
// imageRepository.ts
async update(id: string, data: UpdateImageData): Promise<FaceImage> {
  try {
    const images = await this.findAll();
    const index = images.findIndex((img) => img.id === id);

    if (index === -1) {
      throw new ImageNotFoundError(id);
    }

    images[index] = { ...images[index], ...data };

    // Write to file
    fs.writeFileSync(
      this.dataFile,
      JSON.stringify(images, null, 2),
      'utf-8'
    );

    return images[index];
  } catch (error) {
    if (error instanceof ImageNotFoundError) {
      throw error;
    }

    // File system error
    throw new DatabaseError('Failed to update image', {
      imageId: id,
      error: (error as Error).message,
    });
  }
}
```

## Frontend Error Handling

### Service Layer Error Handling

**File**: `client/src/services/api.ts`

Axios interceptor for error handling:

```typescript
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    // Network error
    if (!error.response) {
      return Promise.reject({
        code: 'NETWORK_ERROR',
        message: 'Network error - please check your connection',
      });
    }

    // API error response
    const apiError = error.response.data?.error;
    if (apiError) {
      return Promise.reject(apiError);
    }

    // Generic HTTP error
    return Promise.reject({
      code: 'HTTP_ERROR',
      message: `HTTP ${error.response.status}: ${error.response.statusText}`,
    });
  }
);
```

### Store Error Handling

Stores manage error state:

```typescript
// authStore.ts
interface AuthState {
  user: User | null;
  error: string | null;
  isLoading: boolean;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  error: null,
  isLoading: false,

  login: async (username: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authService.login(username, password);
      set({ user: response.user, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'Login failed',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
```

### Component Error Handling

Components display errors from stores:

```typescript
// LoginForm.tsx
export const LoginForm: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    await login(username, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <ErrorMessage message={error} onDismiss={clearError} />
      )}

      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        disabled={isLoading}
      />

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={isLoading}
      />

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

### Error Boundary

Catch React render errors:

```typescript
// ErrorBoundary.tsx
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage in App.tsx
function App() {
  return (
    <ErrorBoundary>
      <Router>
        {/* Routes */}
      </Router>
    </ErrorBoundary>
  );
}
```

### WebSocket Error Handling

Handle connection errors:

```typescript
// socketService.ts
export const socketService = {
  connect: (token: string) => {
    const socket = io(WS_URL, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      // Update connection status in store
      socketStore.setConnectionError(error.message);
    });

    socket.on('disconnect', (reason) => {
      console.warn('WebSocket disconnected:', reason);
      // Update connection status
      socketStore.setConnected(false);
    });

    socket.on('connect', () => {
      console.log('WebSocket connected');
      socketStore.setConnected(true);
      socketStore.setConnectionError(null);
    });

    return socket;
  },
};
```

## Error Response Format

### Successful Response

```json
{
  "success": true,
  "data": {
    // Response data
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Optional additional context
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Error Codes Reference

### Authentication (401)
- `INVALID_CREDENTIALS` - Wrong username/password
- `UNAUTHORIZED` - Missing or invalid token
- `TOKEN_EXPIRED` - JWT token expired
- `SESSION_INVALID` - Session is invalid

### Resource Not Found (404)
- `USER_NOT_FOUND` - User doesn't exist
- `IMAGE_NOT_FOUND` - Image doesn't exist
- `PERSON_NOT_FOUND` - Person doesn't exist
- `QUEUE_EMPTY` - No images in queue

### Conflict (409)
- `IMAGE_ALREADY_ASSIGNED` - Image assigned to another user
- `USER_ALREADY_PROCESSING` - User has active image

### Validation (400)
- `INVALID_INPUT` - Invalid request data
- `MISSING_REQUIRED_FIELD` - Required field missing
- `INVALID_IMAGE_ACTION` - Invalid action value

### System (500)
- `INTERNAL_SERVER_ERROR` - General server error
- `DATABASE_ERROR` - Data access error
- `TIMEOUT_ERROR` - Operation timeout

## Best Practices

### 1. Use Specific Error Types

```typescript
// Good
throw new QueueEmptyError();

// Bad
throw new Error('Queue is empty');
```

### 2. Include Context in Errors

```typescript
// Good
throw new ImageNotFoundError(imageId);

// Bad
throw new Error('Image not found');
```

### 3. Log Errors Appropriately

```typescript
// Good
this.logger.error('Failed to process image', {
  error: error.message,
  imageId,
  userId,
  stack: error.stack,
});

// Bad
console.log('Error:', error);
```

### 4. Don't Expose Internal Details

```typescript
// Good (Production)
message: 'An internal error occurred'

// Bad (Production)
message: 'Failed to read file at /var/data/images.json'
```

### 5. Provide Actionable Messages

```typescript
// Good
'No images available in queue. Please wait for new images.'

// Bad
'Queue empty'
```

### 6. Handle Async Errors

```typescript
// Good
try {
  await service.processImage(imageId);
} catch (error) {
  handleError(error);
}

// Bad
service.processImage(imageId); // Unhandled promise rejection
```

### 7. Clean Up Resources on Error

```typescript
try {
  const file = await openFile(path);
  const data = await processFile(file);
  return data;
} catch (error) {
  // Clean up
  if (file) await closeFile(file);
  throw error;
} finally {
  // Always runs
  cleanup();
}
```

## Testing Error Handling

### Unit Tests

```typescript
describe('QueueService', () => {
  it('should throw QueueEmptyError when no images available', async () => {
    mockRepository.findWaiting.mockResolvedValue([]);

    await expect(
      queueService.getNextImage('user-1')
    ).rejects.toThrow(QueueEmptyError);
  });

  it('should throw InvalidOperationError for invalid action', async () => {
    await expect(
      queueService.submitResult('img-1', 'user-2', 'matched')
    ).rejects.toThrow(InvalidOperationError);
  });
});
```

### Integration Tests

```typescript
describe('POST /api/images/next', () => {
  it('should return 404 when queue is empty', async () => {
    const response = await request(app)
      .post('/api/images/next')
      .set('Authorization', `Bearer ${token}`)
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('QUEUE_EMPTY');
  });
});
```

## Related Documentation

- [Architecture Overview](../architecture/overview.md) - System architecture
- [Backend Architecture](../architecture/backend.md) - Server error handling
- [API Documentation](../api/README.md) - API error responses
- [Logging Guidelines](./logging.md) - Error logging standards
