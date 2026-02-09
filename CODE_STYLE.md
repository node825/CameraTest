# Code Style Guide

This document provides a comprehensive code style guide for the Face Recognition QA System.

## Table of Contents

- [Core Principles](#core-principles)
- [Naming Conventions](#naming-conventions)
- [TypeScript Guidelines](#typescript-guidelines)
- [File Organization](#file-organization)
- [Comments and Documentation](#comments-and-documentation)
- [Error Handling](#error-handling)
- [React Components](#react-components)
- [Testing Style](#testing-style)

## Core Principles

### 1. English-Only Code

**MANDATORY**: All identifiers, comments, and documentation must use English.

```typescript
// ✅ CORRECT
const userName = 'David';
const imageQueue: FaceImage[] = [];

// ❌ WRONG
const שםמשתמש = 'David';
const תורתמונות: FaceImage[] = [];
```

**Exception**: User-facing strings can be in any language:

```typescript
// ✅ CORRECT
const errorMessage = 'שגיאה בטעינת התמונה';
```

See [docs/guidelines/english-only.md](docs/guidelines/english-only.md) for complete details.

### 2. Clarity Over Cleverness

Write code that is easy to understand, not code that demonstrates advanced techniques.

```typescript
// ✅ GOOD - Clear and readable
function isImageProcessing(image: FaceImage): boolean {
  return image.status === ImageStatus.PROCESSING;
}

// ❌ BAD - Too clever
const isImgProc = (img: FaceImage) => img.status === ImageStatus.PROCESSING;
```

### 3. Consistency

Follow existing patterns in the codebase. If you see a pattern used consistently, continue using it.

### 4. DRY (Don't Repeat Yourself)

Extract repeated logic into reusable functions.

```typescript
// ✅ GOOD
function formatTimestamp(date: Date): string {
  return date.toISOString();
}

const createdAt = formatTimestamp(new Date());
const updatedAt = formatTimestamp(new Date());

// ❌ BAD
const createdAt = new Date().toISOString();
const updatedAt = new Date().toISOString();
```

## Naming Conventions

### Variables

- Use **camelCase**
- Use descriptive names
- Boolean variables should be prefixed with `is`, `has`, `should`, or `can`

```typescript
// ✅ GOOD
const imageQueue: FaceImage[] = [];
const isProcessing = false;
const hasPermission = true;
const shouldRetry = false;

// ❌ BAD
const iq: FaceImage[] = [];
const processing = false;
const permission = true;
```

### Functions

- Use **camelCase**
- Use verb-first names that describe what the function does
- Be specific about the action

```typescript
// ✅ GOOD
function assignImageToUser(imageId: string, userId: string): void {}
function getNextAvailableImage(): FaceImage | null {}
function validateUserCredentials(username: string, password: string): boolean {}

// ❌ BAD
function assign(id: string, user: string): void {}
function next(): FaceImage | null {}
function validate(u: string, p: string): boolean {}
```

### Classes

- Use **PascalCase**
- Use nouns
- Be specific about responsibility

```typescript
// ✅ GOOD
class ImageService {}
class QueueManager {}
class AuthenticationController {}

// ❌ BAD
class imageService {}
class Queue {}
class Auth {}
```

### Interfaces

- Use **PascalCase** with **'I' prefix**
- Name interfaces based on their contract

```typescript
// ✅ GOOD
interface IImageRepository {
  findById(id: string): Promise<FaceImage | null>;
  update(id: string, data: Partial<FaceImage>): Promise<FaceImage>;
}

interface ILogger {
  info(message: string, meta?: object): void;
  error(message: string, error?: Error): void;
}

// ❌ BAD
interface ImageRepository {}  // Missing 'I' prefix
interface Logger {}
```

### Types and Enums

- Use **PascalCase**

```typescript
// ✅ GOOD
enum ImageStatus {
  WAITING = 'waiting',
  PROCESSING = 'processing',
  MATCHED = 'matched',
  NOT_MATCHED = 'not_matched',
  SKIPPED = 'skipped',
}

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: ErrorDetails;
};

// ❌ BAD
enum imageStatus {}
type apiResponse<T> = {};
```

### Constants

- Use **UPPER_SNAKE_CASE**

```typescript
// ✅ GOOD
const MAX_QUEUE_SIZE = 100;
const DEFAULT_TIMEOUT = 60000;
const API_BASE_URL = 'http://localhost:3000/api';

// ❌ BAD
const maxQueueSize = 100;
const defaultTimeout = 60000;
```

### Files and Directories

- Use **kebab-case** or **PascalCase** based on content
- Component files: **PascalCase** (e.g., `ImageViewer.tsx`)
- Service files: **camelCase** (e.g., `imageService.ts`)
- Directories: **kebab-case** (e.g., `image-processing/`)

## TypeScript Guidelines

### Use Strict Mode

Always compile with `strict: true` in `tsconfig.json`.

### Explicit Return Types

Define return types for all public functions:

```typescript
// ✅ GOOD
function calculateAverage(numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0) / numbers.length;
}

// ❌ BAD
function calculateAverage(numbers: number[]) {
  return numbers.reduce((a, b) => a + b, 0) / numbers.length;
}
```

### Avoid `any`

Use proper typing or `unknown` with type guards:

```typescript
// ✅ GOOD
function processData(data: unknown): void {
  if (typeof data === 'string') {
    console.log(data.toUpperCase());
  }
}

// ❌ BAD
function processData(data: any): void {
  console.log(data.toUpperCase());
}
```

### Prefer Interface Over Type

For object shapes, prefer `interface`:

```typescript
// ✅ GOOD
interface IUser {
  id: string;
  username: string;
}

// ❌ LESS PREFERRED (but not wrong)
type User = {
  id: string;
  username: string;
};
```

Use `type` for unions, intersections, and aliases:

```typescript
// ✅ GOOD
type Status = 'pending' | 'active' | 'completed';
type UserWithRole = User & { role: string };
```

## File Organization

Organize imports and code in a consistent order:

```typescript
// 1. External imports (alphabetical)
import express from 'express';
import { v4 as uuidv4 } from 'uuid';

// 2. Internal imports - Types/Interfaces
import { FaceImage, ImageStatus } from '@shared/types';
import { ILogger } from './interfaces';

// 3. Internal imports - Code
import { ImageRepository } from './repositories/imageRepository';
import { QueueService } from './services/queueService';

// 4. Type definitions
interface IServiceConfig {
  timeout: number;
  maxRetries: number;
}

// 5. Constants
const DEFAULT_TIMEOUT = 60000;
const MAX_RETRIES = 3;

// 6. Main class/function implementations
export class ImageService {
  // Implementation
}

// 7. Helper functions (if not extracted to separate file)
function formatError(error: Error): string {
  return `Error: ${error.message}`;
}

// 8. Exports (if needed separately)
export { ImageService };
```

## Comments and Documentation

### TSDoc for Public APIs

All public classes, interfaces, and methods must have TSDoc comments:

```typescript
/**
 * Service responsible for managing the image processing queue.
 *
 * This service handles image assignment, timeout management, and queue state.
 * It ensures only one user can process an image at a time.
 *
 * @example
 * ```typescript
 * const queueService = new QueueService(imageRepository, logger);
 * const nextImage = await queueService.dequeue(userId);
 * ```
 */
export class QueueService {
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
```

### Inline Comments

Use inline comments to explain **why**, not **what**:

```typescript
// ✅ GOOD - Explains WHY
// Use setTimeout instead of setInterval to prevent overlapping executions
setTimeout(() => this.checkTimeouts(), 1000);

// ❌ BAD - Explains WHAT (code already shows this)
// Set timeout to 1000ms
setTimeout(() => this.checkTimeouts(), 1000);
```

### TODO Comments

Use TODO comments for future improvements:

```typescript
// TODO: Implement exponential backoff for retries
// TODO(username): Add validation for email format
// FIXME: Race condition when multiple users access same image
```

## Error Handling

### Use Custom Error Classes

Create meaningful error classes:

```typescript
// ✅ GOOD
export class QueueEmptyError extends Error {
  constructor() {
    super('No images available in queue');
    this.name = 'QueueEmptyError';
  }
}

export class ImageNotFoundError extends Error {
  constructor(imageId: string) {
    super(`Image not found: ${imageId}`);
    this.name = 'ImageNotFoundError';
  }
}
```

### Consistent Error Responses

Use consistent error response format:

```typescript
// ✅ GOOD
return res.status(404).json({
  success: false,
  error: {
    code: ErrorCode.IMAGE_NOT_FOUND,
    message: 'Image not found',
    details: { imageId }
  },
  timestamp: new Date().toISOString()
});
```

### Try-Catch with Context

Add context to caught errors:

```typescript
// ✅ GOOD
try {
  await this.imageRepository.update(imageId, data);
} catch (error) {
  this.logger.error('Failed to update image', {
    imageId,
    error: error instanceof Error ? error.message : 'Unknown error'
  });
  throw new ImageUpdateError(imageId, error);
}
```

## React Components

### Function Components with TypeScript

```typescript
// ✅ GOOD
interface ImageViewerProps {
  image: FaceImage;
  onMatch: (personName: string) => void;
  onSkip: () => void;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  image,
  onMatch,
  onSkip
}) => {
  return (
    <div className="image-viewer">
      {/* Implementation */}
    </div>
  );
};
```

### Props Destructuring

Destructure props in function signature:

```typescript
// ✅ GOOD
export const Button: React.FC<ButtonProps> = ({ label, onClick, disabled }) => {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
};

// ❌ BAD
export const Button: React.FC<ButtonProps> = (props) => {
  return <button onClick={props.onClick} disabled={props.disabled}>{props.label}</button>;
};
```

### Custom Hooks

Prefix custom hooks with `use`:

```typescript
// ✅ GOOD
export function useImageQueue() {
  const [images, setImages] = useState<FaceImage[]>([]);
  // Implementation
  return { images, refresh };
}

// ❌ BAD
export function imageQueue() {
  // Implementation
}
```

## Testing Style

### Descriptive Test Names

```typescript
// ✅ GOOD
describe('QueueService', () => {
  describe('dequeue', () => {
    it('should assign the next available image to user', async () => {
      // Test implementation
    });

    it('should return null when queue is empty', async () => {
      // Test implementation
    });

    it('should throw error when user is already processing an image', async () => {
      // Test implementation
    });
  });
});

// ❌ BAD
describe('QueueService', () => {
  it('test1', () => {});
  it('works', () => {});
});
```

### AAA Pattern

Follow Arrange-Act-Assert pattern:

```typescript
it('should calculate user statistics correctly', () => {
  // Arrange
  const user = createTestUser();
  const images = createTestImages(5);

  // Act
  const stats = calculateUserStats(user, images);

  // Assert
  expect(stats.totalProcessed).toBe(5);
  expect(stats.matched).toBe(3);
});
```

---

For more detailed guidelines, see:
- [English-Only Policy](docs/guidelines/english-only.md)
- [Naming Conventions](docs/guidelines/naming-conventions.md)
- [Error Handling](docs/guidelines/error-handling.md)
- [Logging Standards](docs/guidelines/logging.md)
