# Shared Types Package

This package contains shared TypeScript types and interfaces used across the Face Recognition QA System monorepo.

## Purpose

The shared types package provides a single source of truth for type definitions used by both the client and server applications. This ensures type consistency and prevents duplication.

## Contents

- **Core Entities**: User, FaceImage, and related types
- **Enums**: ImageStatus, ErrorCode, and other enumerated types
- **API Types**: Request/response types for HTTP endpoints
- **WebSocket Types**: Event types for real-time communication
- **Statistics Types**: User and system statistics interfaces

## Usage

### In Server

```typescript
import { FaceImage, ImageStatus, User } from '@face-recognition-qa/shared';

const image: FaceImage = {
  id: '1',
  fileName: 'image001.jpg',
  status: ImageStatus.WAITING,
  assignedTo: null,
  assignedAt: null,
  processedAt: null,
  result: null,
};
```

### In Client

```typescript
import { FaceImage, ImageStatus, ApiResponse } from '@face-recognition-qa/shared';

function processImage(image: FaceImage): void {
  if (image.status === ImageStatus.PROCESSING) {
    // Handle processing state
  }
}
```

## Type Categories

### 1. Core Entity Types

Represents the main domain entities:
- `User`: User account information
- `FaceImage`: Image data and processing state
- `Person`: Person identification data

### 2. Enum Types

Enumerated values for type safety:
- `ImageStatus`: Image processing states
- `ErrorCode`: Standardized error codes

### 3. API Request/Response Types

Types for HTTP API communication:
- `LoginRequest`, `LoginResponse`
- `ImageActionRequest`, `ImageActionResponse`
- `ApiResponse<T>`: Generic API response wrapper

### 4. WebSocket Event Types

Types for real-time events:
- `ImageAssignedEvent`
- `ImageMatchedEvent`
- `QueueUpdatedEvent`
- `UserActivityEvent`

### 5. Statistics Types

Types for statistics and metrics:
- `UserStats`: Individual user statistics
- `SystemStats`: System-wide statistics
- `QueueStatus`: Queue state information

## Type Safety Benefits

1. **Compile-time checks**: TypeScript catches type mismatches before runtime
2. **Auto-completion**: IDEs provide intelligent code completion
3. **Refactoring safety**: Changes to types are caught across the entire codebase
4. **Documentation**: Types serve as inline documentation
5. **Contract enforcement**: Client and server must agree on data structures

## Development Guidelines

### Adding New Types

1. Add types to `types/index.ts`
2. Use English-only naming (see [docs/guidelines/english-only.md](../docs/guidelines/english-only.md))
3. Follow naming conventions (see [docs/guidelines/naming-conventions.md](../docs/guidelines/naming-conventions.md))
4. Add TSDoc comments for complex types
5. Export all public types

### Naming Conventions

- **Interfaces**: PascalCase with 'I' prefix (e.g., `IUser`, `IImageRepository`)
- **Types**: PascalCase (e.g., `ApiResponse`, `UserStats`)
- **Enums**: PascalCase for name, UPPER_SNAKE_CASE for members

### Example Type Definition

```typescript
/**
 * Represents a user in the Face Recognition QA System.
 *
 * @property id - Unique identifier for the user
 * @property username - Username for authentication
 * @property displayName - Display name shown in UI
 * @property role - User role (user or admin)
 */
export interface User {
  id: string;
  username: string;
  displayName: string;
  role: 'user' | 'admin';
}
```

## Type Validation

While TypeScript provides compile-time type checking, runtime validation is handled separately:

- **Server**: Uses Zod schemas for runtime validation
- **Client**: Validates API responses before using data

## Testing

Types are validated through:
1. TypeScript compiler (`npm run typecheck`)
2. ESLint rules
3. Usage in server and client code

## Version Management

The shared package version follows the main project version. Breaking changes to types require coordination between client and server updates.

## Related Documentation

- [Architecture Overview](../ARCHITECTURE.md)
- [English-Only Policy](../docs/guidelines/english-only.md)
- [Naming Conventions](../docs/guidelines/naming-conventions.md)
- [Code Style Guide](../CODE_STYLE.md)

---

This package is a critical component of the monorepo structure, ensuring type consistency across all applications.
