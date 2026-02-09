# Naming Conventions

This document defines the naming conventions used throughout the Face Recognition QA System.

## Table of Contents

- [General Principles](#general-principles)
- [Quick Reference Table](#quick-reference-table)
- [Variables](#variables)
- [Functions](#functions)
- [Classes](#classes)
- [Interfaces](#interfaces)
- [Types and Enums](#types-and-enums)
- [Constants](#constants)
- [Files and Directories](#files-and-directories)
- [React Components](#react-components)
- [Common Patterns](#common-patterns)

## General Principles

### 1. English Only

**MANDATORY**: All names must use English (ASCII characters only).

```typescript
// ✅ CORRECT
const userName = 'David';

// ❌ WRONG
const שםמשתמש = 'David';
```

See [English-Only Policy](./english-only.md) for details.

### 2. Descriptive Names

Use names that clearly describe the purpose:

```typescript
// ✅ GOOD
const activeUserCount = 42;
function calculateAverageProcessingTime(): number {}

// ❌ BAD
const n = 42;
function calc(): number {}
```

### 3. Avoid Abbreviations

Use full words unless the abbreviation is universally understood:

```typescript
// ✅ GOOD
const imageRepository = new ImageRepository();
const httpClient = axios.create();
const apiKey = process.env.API_KEY;

// ❌ BAD
const imgRepo = new ImageRepository();
const client = axios.create();  // Too generic
const key = process.env.API_KEY;  // Too generic
```

**Acceptable abbreviations**:
- `id` (identifier)
- `url` (uniform resource locator)
- `http` / `https`
- `api` (application programming interface)
- `dto` (data transfer object)
- `jwt` (JSON web token)

### 4. Consistency

Follow existing patterns in the codebase. If you see a naming pattern used consistently, continue using it.

## Quick Reference Table

| Element | Convention | Example |
|---------|------------|---------|
| **Variables** | camelCase | `userName`, `imageQueue` |
| **Functions** | camelCase | `assignImage()`, `getNextUser()` |
| **Classes** | PascalCase | `ImageService`, `QueueManager` |
| **Interfaces** | PascalCase + 'I' prefix | `IImageRepository`, `ILogger` |
| **Types** | PascalCase | `ApiResponse`, `UserStats` |
| **Enums** | PascalCase | `ImageStatus`, `ErrorCode` |
| **Enum Members** | UPPER_SNAKE_CASE | `WAITING`, `PROCESSING` |
| **Constants** | UPPER_SNAKE_CASE | `MAX_QUEUE_SIZE`, `DEFAULT_TIMEOUT` |
| **Private Fields** | camelCase + `_` prefix (optional) | `_logger`, `_cache` |
| **React Components** | PascalCase | `ImageViewer`, `LoginForm` |
| **Component Files** | PascalCase.tsx | `ImageViewer.tsx` |
| **Service Files** | camelCase.ts | `imageService.ts` |
| **Directories** | kebab-case | `image-processing/`, `user-auth/` |

## Variables

### Convention: camelCase

```typescript
// ✅ CORRECT
const userName = 'David';
const imageQueue: FaceImage[] = [];
const processingTimeout = 60000;
let activeUserCount = 0;
```

### Boolean Variables

Prefix with `is`, `has`, `should`, `can`, or `will`:

```typescript
// ✅ CORRECT
const isProcessing = true;
const hasPermission = false;
const shouldRetry = true;
const canDelete = false;
const willExpire = true;

// ❌ BAD
const processing = true;  // Ambiguous
const permission = false;  // Not clearly boolean
```

### Collections

Use plural nouns for arrays and collections:

```typescript
// ✅ CORRECT
const images: FaceImage[] = [];
const users: User[] = [];
const activeConnections = new Set<string>();

// ❌ BAD
const image: FaceImage[] = [];  // Should be plural
const userList: User[] = [];   // Redundant 'List'
```

### Temporary/Loop Variables

Use descriptive names even for loop variables:

```typescript
// ✅ GOOD
for (const image of images) {
  processImage(image);
}

images.forEach((image, imageIndex) => {
  console.log(`Processing image ${imageIndex}`);
});

// ⚠️ ACCEPTABLE (for simple loops)
for (let i = 0; i < images.length; i++) {
  processImage(images[i]);
}

// ❌ BAD (unclear context)
for (const x of images) {
  processImage(x);
}
```

## Functions

### Convention: camelCase

Use verb-first names that describe the action:

```typescript
// ✅ CORRECT
function assignImageToUser(imageId: string, userId: string): void {}
function getNextAvailableImage(): FaceImage | null {}
function validateUserCredentials(username: string, password: string): boolean {}
function calculateAverageProcessingTime(userId: string): number {}

// ❌ BAD
function assign(id: string, user: string): void {}  // Too vague
function next(): FaceImage | null {}  // Missing context
function validate(u: string, p: string): boolean {}  // Abbreviated params
```

### Common Verb Prefixes

| Prefix | Meaning | Example |
|--------|---------|---------|
| `get` | Retrieve data | `getUser()`, `getNextImage()` |
| `set` | Set a value | `setStatus()`, `setProcessing()` |
| `find` | Search for something | `findById()`, `findWaiting()` |
| `create` | Create new entity | `createUser()`, `createSession()` |
| `update` | Modify existing | `updateStatus()`, `updateImage()` |
| `delete` | Remove entity | `deleteUser()`, `deleteImage()` |
| `is` / `has` | Check boolean | `isValid()`, `hasPermission()` |
| `calculate` | Compute value | `calculateTotal()`, `calculateStats()` |
| `validate` | Check validity | `validateInput()`, `validateToken()` |
| `handle` | Event handler | `handleClick()`, `handleSubmit()` |
| `on` | Event callback | `onImageLoaded()`, `onTimeout()` |

### Async Functions

No special naming convention needed (TypeScript shows return type):

```typescript
// ✅ CORRECT
async function fetchUser(userId: string): Promise<User> {
  // Implementation
}

// ❌ NOT NEEDED (redundant)
async function fetchUserAsync(userId: string): Promise<User> {
  // Implementation
}
```

## Classes

### Convention: PascalCase

Use noun-based names:

```typescript
// ✅ CORRECT
class ImageService {}
class QueueManager {}
class UserRepository {}
class AuthenticationController {}
class WebSocketHandler {}

// ❌ BAD
class imageService {}  // Should be PascalCase
class ProcessImages {}  // Use noun, not verb
class Auth {}  // Too vague
```

### Service Classes

Suffix with `Service`:

```typescript
class ImageService {}
class QueueService {}
class AuthService {}
class StatsService {}
```

### Repository Classes

Suffix with `Repository`:

```typescript
class ImageRepository {}
class UserRepository {}
```

### Controller Classes

Suffix with `Controller`:

```typescript
class ImageController {}
class AuthController {}
class StatsController {}
```

### Manager Classes

Suffix with `Manager` for coordination logic:

```typescript
class QueueManager {}
class ConnectionManager {}
```

## Interfaces

### Convention: PascalCase + 'I' Prefix

```typescript
// ✅ CORRECT
interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  findWaiting(): Promise<FaceImage[]>;
}

interface ILogger {
  info(message: string, meta?: object): void;
  error(message: string, error?: Error): void;
}

interface IQueueService {
  dequeue(userId: string): Promise<FaceImage | null>;
  enqueue(imageId: string): Promise<void>;
}

// ❌ BAD
interface ImageRepository {}  // Missing 'I' prefix
interface iLogger {}  // Wrong case
interface I_Logger {}  // Wrong format
```

### Props Interfaces (React)

Suffix with `Props`:

```typescript
// ✅ CORRECT
interface ImageViewerProps {
  image: FaceImage;
  onMatch: (personName: string) => void;
  onSkip: () => void;
}

interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}
```

### State Interfaces

Suffix with `State`:

```typescript
// ✅ CORRECT
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

interface ImageState {
  currentImage: FaceImage | null;
  queue: FaceImage[];
  isLoading: boolean;
}
```

## Types and Enums

### Types: PascalCase

```typescript
// ✅ CORRECT
type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: ErrorDetails;
  timestamp: string;
};

type ImageAction = 'match' | 'skip' | 'not_match';
type UserRole = 'user' | 'admin';

// ❌ BAD
type apiResponse<T> = {};  // Wrong case
type image_action = 'match' | 'skip';  // Wrong case
```

### Enums: PascalCase

Enum name and members have different conventions:

```typescript
// ✅ CORRECT
enum ImageStatus {
  WAITING = 'waiting',
  PROCESSING = 'processing',
  MATCHED = 'matched',
  NOT_MATCHED = 'not_matched',
  SKIPPED = 'skipped',
}

enum ErrorCode {
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  IMAGE_NOT_FOUND = 'IMAGE_NOT_FOUND',
  QUEUE_EMPTY = 'QUEUE_EMPTY',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
}

// ❌ BAD
enum imageStatus {  // Wrong case
  Waiting = 'waiting',  // Wrong case
  processing = 'processing',  // Wrong case
}
```

## Constants

### Convention: UPPER_SNAKE_CASE

```typescript
// ✅ CORRECT
const MAX_QUEUE_SIZE = 100;
const DEFAULT_TIMEOUT = 60000;
const API_BASE_URL = 'http://localhost:3000/api';
const IMAGE_PROCESSING_TIMEOUT = 60 * 1000;

// ❌ BAD
const maxQueueSize = 100;  // Wrong case
const defaultTimeout = 60000;  // Wrong case
const ApiBaseUrl = 'http://localhost:3000/api';  // Wrong case
```

### Configuration Constants

Group related constants in objects:

```typescript
// ✅ GOOD
const CONFIG = {
  MAX_QUEUE_SIZE: 100,
  DEFAULT_TIMEOUT: 60000,
  API_BASE_URL: 'http://localhost:3000/api',
} as const;

// Also acceptable
const QUEUE_CONFIG = {
  MAX_SIZE: 100,
  TIMEOUT: 60000,
} as const;
```

## Files and Directories

### Component Files: PascalCase

```
ImageViewer.tsx
LoginForm.tsx
StatsPanel.tsx
QueueStatus.tsx
```

### Service Files: camelCase

```
imageService.ts
authService.ts
queueService.ts
socketService.ts
```

### Utility Files: camelCase

```
helpers.ts
formatters.ts
validators.ts
constants.ts
```

### Repository Files: camelCase

```
imageRepository.ts
userRepository.ts
```

### Directories: kebab-case

```
image-processing/
user-management/
api-controllers/
shared-types/
```

**Exception**: Component directories often match component name:

```
ImageViewer/
  ImageViewer.tsx
  ImageViewer.test.tsx
  ImageViewer.styles.css
```

## React Components

### Component Names: PascalCase

```typescript
// ✅ CORRECT
export const ImageViewer: React.FC<ImageViewerProps> = (props) => {
  return <div>...</div>;
};

export const LoginForm: React.FC<LoginFormProps> = (props) => {
  return <form>...</form>;
};

// ❌ BAD
export const imageViewer: React.FC<ImageViewerProps> = (props) => {
  return <div>...</div>;
};
```

### Event Handlers: handle + Event

```typescript
// ✅ CORRECT
const handleClick = () => {};
const handleSubmit = (event: FormEvent) => {};
const handleImageLoad = () => {};
const handleTimeout = () => {};

// ❌ BAD
const click = () => {};  // Missing 'handle'
const onSubmit = () => {};  // Use 'handle' for internal handlers
```

### Event Props: on + Event

```typescript
// ✅ CORRECT
interface ButtonProps {
  onClick: () => void;
  onHover: () => void;
  onSubmit: (data: FormData) => void;
}

// Usage
<Button onClick={handleClick} />
```

### Custom Hooks: use + Name

```typescript
// ✅ CORRECT
export function useAuth() {
  // Implementation
}

export function useImageQueue() {
  // Implementation
}

export function useWebSocket(url: string) {
  // Implementation
}

// ❌ BAD
export function auth() {}  // Missing 'use'
export function imageQueue() {}  // Missing 'use'
```

## Common Patterns

### Repository Methods

```typescript
// Find operations
findById(id: string): Promise<T | null>
findAll(): Promise<T[]>
findByUsername(username: string): Promise<T | null>
findWaiting(): Promise<T[]>

// Create operations
create(data: CreateDTO): Promise<T>
createMany(data: CreateDTO[]): Promise<T[]>

// Update operations
update(id: string, data: UpdateDTO): Promise<T>
updateMany(ids: string[], data: UpdateDTO): Promise<T[]>

// Delete operations
delete(id: string): Promise<void>
deleteMany(ids: string[]): Promise<void>
```

### Service Methods

```typescript
// Business logic operations
assignImageToUser(imageId: string, userId: string): Promise<void>
processImageTimeout(imageId: string): Promise<void>
calculateUserStatistics(userId: string): Promise<UserStats>
validateUserCredentials(username: string, password: string): boolean
```

### Controller Methods

```typescript
// HTTP method + Resource
async getUsers(req: Request, res: Response): Promise<void>
async getUser(req: Request, res: Response): Promise<void>
async createUser(req: Request, res: Response): Promise<void>
async updateUser(req: Request, res: Response): Promise<void>
async deleteUser(req: Request, res: Response): Promise<void>
```

### Boolean Methods

```typescript
// Check operations
isValid(): boolean
isExpired(): boolean
isProcessing(): boolean
hasPermission(): boolean
hasActiveImage(): boolean
canProcess(): boolean
shouldRetry(): boolean
```

### Array Operations

```typescript
// Collection operations
const users = getAllUsers();
const activeUsers = getActiveUsers();
const matchedImages = filterMatchedImages(images);
const sortedImages = sortImagesByDate(images);
```

## Examples

### Complete Service Class

```typescript
/**
 * Service for managing the image processing queue.
 */
export class QueueService implements IQueueService {
  private readonly imageRepository: IImageRepository;
  private readonly logger: ILogger;
  private readonly TIMEOUT_DURATION = 60000;

  constructor(imageRepository: IImageRepository, logger: ILogger) {
    this.imageRepository = imageRepository;
    this.logger = logger;
  }

  /**
   * Retrieves the next available image from the queue.
   */
  async dequeue(userId: string): Promise<FaceImage | null> {
    const waitingImages = await this.imageRepository.findWaiting();

    if (waitingImages.length === 0) {
      this.logger.info('Queue is empty', { userId });
      return null;
    }

    const nextImage = waitingImages[0];
    return await this.assignImageToUser(nextImage.id, userId);
  }

  /**
   * Returns an image to the waiting queue.
   */
  async enqueue(imageId: string): Promise<void> {
    const image = await this.imageRepository.findById(imageId);

    if (!image) {
      throw new ImageNotFoundError(imageId);
    }

    await this.imageRepository.update(imageId, {
      status: ImageStatus.WAITING,
      assignedTo: null,
      assignedAt: null,
    });

    this.logger.info('Image returned to queue', { imageId });
  }

  /**
   * Checks for and processes timed-out images.
   */
  async checkTimeouts(): Promise<void> {
    const processingImages = await this.findProcessingImages();
    const now = Date.now();

    for (const image of processingImages) {
      if (this.isTimeout(image, now)) {
        await this.enqueue(image.id);
        this.logger.warn('Image timeout', { imageId: image.id });
      }
    }
  }

  private async assignImageToUser(
    imageId: string,
    userId: string
  ): Promise<FaceImage> {
    return await this.imageRepository.update(imageId, {
      status: ImageStatus.PROCESSING,
      assignedTo: userId,
      assignedAt: new Date().toISOString(),
    });
  }

  private async findProcessingImages(): Promise<FaceImage[]> {
    const allImages = await this.imageRepository.findAll();
    return allImages.filter((img) => img.status === ImageStatus.PROCESSING);
  }

  private isTimeout(image: FaceImage, currentTime: number): boolean {
    if (!image.assignedAt) return false;
    const assignedTime = new Date(image.assignedAt).getTime();
    return currentTime - assignedTime > this.TIMEOUT_DURATION;
  }
}
```

## Summary

- **English only**: All names must use English (ASCII characters)
- **Be descriptive**: Names should clearly indicate purpose
- **Follow conventions**: Use the correct case for each element type
- **Stay consistent**: Follow existing patterns in the codebase
- **Avoid abbreviations**: Use full words unless universally understood

For more information, see:
- [English-Only Policy](./english-only.md)
- [Code Style Guide](../../CODE_STYLE.md)
- [Contributing Guidelines](../../CONTRIBUTING.md)
