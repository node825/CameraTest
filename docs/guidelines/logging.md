# Logging Guidelines

This document describes logging standards and best practices for the Face Recognition QA System.

## Logging Philosophy

1. **Informative** - Logs should provide useful information for debugging
2. **Structured** - Use consistent formats for easy parsing
3. **Contextual** - Include relevant context (user ID, image ID, etc.)
4. **Appropriate** - Use correct log levels
5. **Performance-Aware** - Don't log excessively in production

## Backend Logging

### Logger Setup

**File**: `server/src/utils/logger.ts`

Uses Winston for structured logging.

```typescript
import winston from 'winston';
import { config } from '../config';

export const createLogger = (): winston.Logger => {
  return winston.createLogger({
    level: config.logger.level,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    ),
    transports: [
      // Console output (formatted)
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(({ level, message, timestamp, ...meta }) => {
            return `${timestamp} [${level}]: ${message} ${
              Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
            }`;
          })
        ),
      }),

      // Combined log file
      new winston.transports.File({
        filename: path.join(config.logger.dir, 'combined.log'),
        maxsize: config.logger.maxSize,
        maxFiles: config.logger.maxFiles,
      }),

      // Error log file
      new winston.transports.File({
        filename: path.join(config.logger.dir, 'error.log'),
        level: 'error',
        maxsize: config.logger.maxSize,
        maxFiles: config.logger.maxFiles,
      }),
    ],
  });
};
```

### Log Levels

#### error

Critical errors that need immediate attention.

**When to use**:
- Unhandled exceptions
- Database errors
- Failed critical operations
- System failures

**Example**:
```typescript
logger.error('Failed to process image', {
  error: error.message,
  stack: error.stack,
  imageId,
  userId,
  timestamp: new Date().toISOString(),
});
```

#### warn

Warnings about potentially problematic situations.

**When to use**:
- Deprecated API usage
- Configuration issues
- Timeout warnings
- Recoverable errors

**Example**:
```typescript
logger.warn('Image processing timeout', {
  imageId: image.id,
  assignedTo: image.assignedTo,
  assignedAt: image.assignedAt,
  timeoutDuration: config.queue.imageProcessingTimeout,
});
```

#### info

General informational messages about system operation.

**When to use**:
- Application startup
- Service initialization
- User actions (login, logout)
- Business events (image assigned, processed)
- Configuration changes

**Example**:
```typescript
logger.info('Image assigned to user', {
  imageId: assignedImage.id,
  userId,
  queuePosition: 0,
  waitingCount: waitingImages.length - 1,
});
```

#### debug

Detailed information for debugging.

**When to use**:
- Function entry/exit
- Variable values
- Flow control decisions
- Development debugging

**Example**:
```typescript
logger.debug('Validating user credentials', {
  username,
  timestamp: new Date().toISOString(),
});
```

### Logging Best Practices

#### 1. Include Context

Always include relevant context with log messages.

```typescript
// Good
logger.info('User logged in successfully', {
  userId: user.id,
  username: user.username,
  role: user.role,
  ip: req.ip,
  userAgent: req.headers['user-agent'],
});

// Bad
logger.info('User logged in');
```

#### 2. Use Structured Logging

Pass metadata as object, not in message string.

```typescript
// Good
logger.error('Database query failed', {
  query: 'SELECT * FROM users',
  error: error.message,
  duration: queryTime,
});

// Bad
logger.error(`Database query failed: ${error.message}`);
```

#### 3. Log at Appropriate Levels

```typescript
// Application startup - info
logger.info('Server started successfully', {
  port: config.server.port,
  environment: config.node.env,
});

// Configuration issue - warn
logger.warn('Using default JWT secret', {
  recommendation: 'Set JWT_SECRET in production',
});

// Critical failure - error
logger.error('Failed to connect to database', {
  error: error.message,
  retries: 3,
});

// Debug information - debug
logger.debug('Processing queue status request', {
  userId,
  timestamp: new Date().toISOString(),
});
```

#### 4. Don't Log Sensitive Data

Never log passwords, tokens, or personal data.

```typescript
// Good
logger.info('User login attempt', {
  username: user.username,
  success: true,
});

// Bad - NEVER DO THIS
logger.info('User login attempt', {
  username: user.username,
  password: password, // NEVER LOG PASSWORDS
  token: jwtToken,    // NEVER LOG TOKENS
});
```

#### 5. Log Errors with Stack Traces

```typescript
try {
  await processImage(imageId);
} catch (error) {
  logger.error('Image processing failed', {
    error: (error as Error).message,
    stack: (error as Error).stack,
    imageId,
    userId,
  });
  throw error;
}
```

### Logging in Different Layers

#### Controllers

Log HTTP requests and responses.

```typescript
// imageController.ts
async getNextImage(req: Request, res: Response) {
  const userId = req.user!.userId;

  this.logger.info('Get next image request', {
    userId,
    path: req.path,
    method: req.method,
  });

  try {
    const image = await this.queueService.getNextImage(userId);

    this.logger.info('Image assigned successfully', {
      imageId: image.id,
      userId,
    });

    res.json({
      success: true,
      data: { image },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    this.logger.error('Failed to get next image', {
      error: (error as Error).message,
      userId,
    });
    throw error;
  }
}
```

#### Services

Log business logic operations.

```typescript
// queueService.ts
async getNextImage(userId: string): Promise<FaceImage> {
  this.logger.info(`Getting next image for user: ${userId}`);

  // Reset timed out images
  const resetCount = await this.resetTimedOutImages();
  if (resetCount > 0) {
    this.logger.info(`Reset ${resetCount} timed out images`);
  }

  // Get waiting images
  const waitingImages = await this.imageRepository.findWaiting();

  if (waitingImages.length === 0) {
    this.logger.warn('Queue is empty - no waiting images');
    throw new QueueEmptyError();
  }

  const nextImage = waitingImages[0];

  // Assign to user
  const assignedImage = await this.imageRepository.update(nextImage.id, {
    status: ImageStatus.PROCESSING,
    assignedTo: userId,
    assignedAt: getCurrentTimestamp(),
  });

  this.logger.info(`Assigned image ${assignedImage.id} to user ${userId}`, {
    imageId: assignedImage.id,
    userId,
    fileName: assignedImage.fileName,
  });

  return assignedImage;
}
```

#### Repositories

Log data access operations.

```typescript
// imageRepository.ts
async update(id: string, data: UpdateImageData): Promise<FaceImage> {
  this.logger.debug('Updating image', {
    imageId: id,
    updates: Object.keys(data),
  });

  try {
    const images = await this.findAll();
    const index = images.findIndex((img) => img.id === id);

    if (index === -1) {
      this.logger.warn('Image not found for update', { imageId: id });
      throw new ImageNotFoundError(id);
    }

    images[index] = { ...images[index], ...data };

    // Write to file
    fs.writeFileSync(
      this.dataFile,
      JSON.stringify(images, null, 2),
      'utf-8'
    );

    this.logger.debug('Image updated successfully', {
      imageId: id,
      status: images[index].status,
    });

    return images[index];
  } catch (error) {
    this.logger.error('Failed to update image', {
      error: (error as Error).message,
      imageId: id,
    });
    throw error;
  }
}
```

#### Middleware

Log HTTP requests and errors.

```typescript
// requestLogger.ts
export const requestLogger = (logger: ILogger) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startTime = Date.now();

    // Log request
    logger.info('HTTP Request', {
      method: req.method,
      path: req.path,
      query: req.query,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    // Log response when finished
    res.on('finish', () => {
      const duration = Date.now() - startTime;

      logger.info('HTTP Response', {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
      });
    });

    next();
  };
};
```

```typescript
// errorHandler.ts
export const errorHandler = (logger: ILogger) => {
  return (err: Error, req: Request, res: Response, next: NextFunction) => {
    logger.error('Error occurred', {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      body: req.body,
      query: req.query,
      userId: req.user?.userId,
    });

    // Send error response
    // ...
  };
};
```

### WebSocket Logging

Log WebSocket connections and events.

```typescript
// socketHandler.ts
export class SocketHandler {
  constructor(
    httpServer: HttpServer,
    private readonly queueService: QueueService,
    private readonly logger: ILogger
  ) {
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: TypedSocket) => {
      const userId = socket.data.userId!;
      const username = socket.data.username!;

      this.logger.info(`WebSocket client connected: ${username}`, {
        socketId: socket.id,
        userId,
        username,
      });

      socket.on('disconnect', () => {
        this.logger.info(`WebSocket client disconnected: ${username}`, {
          socketId: socket.id,
          userId,
        });
      });

      socket.on('error', (error) => {
        this.logger.error('WebSocket error', {
          error: error.message,
          socketId: socket.id,
          userId,
        });
      });
    });
  }

  async emitImageAssigned(
    userId: string,
    image: FaceImage,
    queueStatus: QueueStatus
  ): Promise<void> {
    this.logger.info(`Emitting image assigned event to user ${userId}`, {
      imageId: image.id,
      userId,
      eventType: 'image:assigned',
    });

    // Emit event
    // ...
  }
}
```

## Frontend Logging

### Console Logging

Use console methods appropriately in development.

```typescript
// Development logging
if (process.env.NODE_ENV === 'development') {
  console.log('WebSocket connected:', socket.id);
  console.debug('Store state updated:', store.getState());
}

// Error logging (always)
console.error('Failed to fetch image:', error);

// Warning logging (always)
console.warn('WebSocket disconnected, retrying...');
```

### Service Logging

Log API calls and responses.

```typescript
// imageService.ts
export const imageService = {
  async getNextImage(): Promise<NextImageResponse> {
    console.log('Fetching next image from queue');

    try {
      const response = await api.post<ApiResponse<NextImageResponse>>(
        '/images/next'
      );

      console.log('Received next image:', {
        imageId: response.data.data?.image?.id,
        queueStatus: response.data.data?.queueStatus,
      });

      return response.data.data!;
    } catch (error) {
      console.error('Failed to fetch next image:', error);
      throw error;
    }
  },
};
```

### Store Logging

Log state changes in development.

```typescript
// imageStore.ts (with middleware)
const log = (config: any) => (set: any, get: any, api: any) =>
  config(
    (args: any) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('  applying', args);
      }
      set(args);
      if (process.env.NODE_ENV === 'development') {
        console.log('  new state', get());
      }
    },
    get,
    api
  );

export const useImageStore = create(
  log((set) => ({
    currentImage: null,
    setCurrentImage: (image) => set({ currentImage: image }),
    // ...
  }))
);
```

### WebSocket Logging

Log connection status and events.

```typescript
// socketService.ts
export const socketService = {
  connect: (token: string) => {
    const socket = io(WS_URL, { auth: { token } });

    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.warn('WebSocket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error.message);
    });

    // Log all incoming events in development
    if (process.env.NODE_ENV === 'development') {
      socket.onAny((eventName, ...args) => {
        console.log(`WebSocket event: ${eventName}`, args);
      });
    }

    return socket;
  },
};
```

## Log File Management

### File Rotation

Winston automatically rotates log files based on configuration:

```typescript
// config/index.ts
export const config = {
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || 'logs',
    maxSize: 10485760, // 10MB
    maxFiles: 5,       // Keep 5 files
  },
};
```

### Log File Location

**Development**:
- Console output only (or minimal file logging)

**Production**:
- `logs/combined.log` - All logs
- `logs/error.log` - Errors only

### Viewing Logs

```bash
# View all logs
tail -f logs/combined.log

# View errors only
tail -f logs/error.log

# Search logs
grep "user-123" logs/combined.log

# View last 100 lines
tail -n 100 logs/combined.log

# Docker logs
docker-compose logs -f server
```

## Log Monitoring

### Production Monitoring

In production, consider:

1. **Log Aggregation** - Use tools like ELK Stack, Splunk, or CloudWatch
2. **Log Analysis** - Set up alerts for errors
3. **Log Visualization** - Create dashboards for metrics
4. **Log Retention** - Define retention policies

### Metrics to Track

- Error rate (errors per minute)
- Request rate (requests per second)
- Response time (average/p95/p99)
- Queue status (waiting/processing/completed)
- Active users count
- WebSocket connections

## Performance Considerations

### Avoid Excessive Logging

```typescript
// Bad - logs on every iteration
for (const image of images) {
  logger.debug('Processing image', { imageId: image.id });
  processImage(image);
}

// Good - log summary
logger.debug('Processing batch of images', {
  count: images.length,
  imageIds: images.map(i => i.id),
});
```

### Use Appropriate Log Levels

```typescript
// Production: LOG_LEVEL=info
// Only logs info, warn, error

// Development: LOG_LEVEL=debug
// Logs debug, info, warn, error
```

### Conditional Logging

```typescript
// Only log in development
if (isDevelopment()) {
  logger.debug('Detailed debugging info', { data });
}

// Only log if enabled
if (config.features.detailedLogging) {
  logger.info('Detailed operation log', { details });
}
```

## Security Considerations

### Never Log Sensitive Data

```typescript
// NEVER log these:
- Passwords (plain or hashed)
- JWT tokens
- API keys
- Credit card numbers
- Personal identifiable information (PII)
- Social security numbers

// Safe to log:
- User IDs
- Usernames
- Email addresses (with caution)
- Timestamps
- Action types
- Error codes
```

### Example of Safe Logging

```typescript
// Good - no sensitive data
logger.info('User authentication successful', {
  userId: user.id,
  username: user.username,
  role: user.role,
  timestamp: new Date().toISOString(),
});

// Bad - contains sensitive data
logger.info('User authentication successful', {
  userId: user.id,
  username: user.username,
  password: user.password,     // NEVER LOG
  token: jwtToken,             // NEVER LOG
});
```

## Testing and Debugging

### Mock Logger for Tests

```typescript
// tests/helpers/mockLogger.ts
export const createMockLogger = (): ILogger => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
});

// Usage in tests
const mockLogger = createMockLogger();
const queueService = new QueueService(mockRepository, mockLogger);

await queueService.getNextImage('user-1');

expect(mockLogger.info).toHaveBeenCalledWith(
  'Getting next image for user: user-1'
);
```

### Debug Mode

Enable verbose logging for debugging:

```bash
# Set debug level
LOG_LEVEL=debug npm run dev

# Or in .env file
LOG_LEVEL=debug
```

## Related Documentation

- [Architecture Overview](../architecture/overview.md) - System architecture
- [Backend Architecture](../architecture/backend.md) - Server implementation
- [Error Handling Guidelines](./error-handling.md) - Error handling patterns
- [Troubleshooting Guide](../development/troubleshooting.md) - Common issues
