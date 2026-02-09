# Contributing to Face Recognition QA System

Thank you for your interest in contributing to this project! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Style Guidelines](#code-style-guidelines)
- [English-Only Code Policy](#english-only-code-policy)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)

## Code of Conduct

This project adheres to professional development standards. All contributors are expected to:

- Write clean, maintainable code
- Follow established conventions and patterns
- Provide constructive feedback in code reviews
- Respect the English-only code policy

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Git
- A code editor (VS Code recommended)

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd TestImages
```

2. Install dependencies:
```bash
npm run install:all
```

3. Install recommended VS Code extensions (if using VS Code):
   - Open the project in VS Code
   - When prompted, click "Install All" for recommended extensions

4. Verify setup:
```bash
npm run lint
npm run format:check
```

## Development Workflow

1. **Create a branch** for your changes:
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

2. **Make your changes** following the code style guidelines

3. **Test your changes**:
```bash
npm run dev        # Test locally
npm run lint       # Check for errors
npm run format     # Format code
```

4. **Commit your changes** with a meaningful commit message:
```bash
git add .
git commit -m "feat: add new feature description"
```

5. **Push your changes**:
```bash
git push origin feature/your-feature-name
```

6. **Open a Pull Request** with a clear description of changes

## Code Style Guidelines

### General Principles

- **Clarity over cleverness**: Write code that is easy to understand
- **DRY (Don't Repeat Yourself)**: Extract common patterns into reusable functions
- **SOLID principles**: Follow object-oriented design principles
- **Dependency injection**: Use constructor injection for testability

### File Organization

```typescript
// 1. Imports (external first, then internal)
import express from 'express';
import { ILogger } from './interfaces';

// 2. Type definitions and interfaces
interface IServiceConfig {
  timeout: number;
}

// 3. Constants
const DEFAULT_TIMEOUT = 60000;

// 4. Class/function implementations
export class MyService {
  // ...
}

// 5. Exports
export { MyService };
```

### Naming Conventions

See [docs/guidelines/naming-conventions.md](docs/guidelines/naming-conventions.md) for detailed naming rules.

**Quick Reference:**

| Element | Format | Example |
|---------|--------|---------|
| Variables | camelCase | `imageQueue`, `userName` |
| Functions | camelCase | `assignImage()`, `getNextUser()` |
| Classes | PascalCase | `ImageService`, `QueueManager` |
| Interfaces | PascalCase + 'I' prefix | `IImageRepository`, `ILogger` |
| Types/Enums | PascalCase | `ImageStatus`, `ErrorCode` |
| Constants | UPPER_SNAKE_CASE | `MAX_QUEUE_SIZE` |

### TypeScript Guidelines

- **Use strict mode**: All TypeScript must compile with `strict: true`
- **Explicit types**: Define return types for all public functions
- **Avoid `any`**: Use proper typing or `unknown` with type guards
- **Interface over type**: Prefer `interface` for object shapes

```typescript
// ✅ GOOD
interface IUserRepository {
  findById(id: string): Promise<User | null>;
}

export class UserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    // Implementation
  }
}

// ❌ BAD
export class UserRepository {
  async findById(id: any) {
    // Implementation
  }
}
```

### Documentation Requirements

All public classes, interfaces, and methods must have TSDoc comments:

```typescript
/**
 * Service responsible for managing the image processing queue.
 *
 * @example
 * ```typescript
 * const queueService = new QueueService(imageRepository, logger);
 * const nextImage = await queueService.dequeue(userId);
 * ```
 */
export class QueueService {
  /**
   * Retrieves the next available image from the queue.
   *
   * @param userId - The unique identifier of the user
   * @returns Promise resolving to the assigned image, or null if queue is empty
   * @throws {QueueEmptyError} When no images are available
   */
  async dequeue(userId: string): Promise<FaceImage | null> {
    // Implementation
  }
}
```

## English-Only Code Policy

**CRITICAL**: All code must use English exclusively.

### What Must Be in English

- ✅ Variable names
- ✅ Function names
- ✅ Class names
- ✅ Interface names
- ✅ Comments
- ✅ Commit messages
- ✅ Documentation

### Exception

User-facing string content (UI text, messages) CAN be in any language:

```typescript
// ✅ CORRECT - English code, Hebrew content
const welcomeMessage = 'ברוכים הבאים למערכת';
```

### Enforcement

The project automatically enforces this policy through:

1. **ESLint**: Detects non-ASCII identifiers
2. **Pre-commit hook**: Blocks commits with non-English code
3. **VS Code**: Highlights non-ASCII characters

See [docs/guidelines/english-only.md](docs/guidelines/english-only.md) for comprehensive details.

## Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
# Feature
feat(auth): add JWT token refresh mechanism

# Bug fix
fix(queue): prevent duplicate image assignments

# Documentation
docs(api): update WebSocket event documentation

# Refactoring
refactor(services): extract common logging logic to utility
```

### Rules

1. Use present tense ("add feature" not "added feature")
2. Use imperative mood ("move cursor to..." not "moves cursor to...")
3. Don't capitalize first letter of subject
4. No period at the end of subject
5. Keep subject line under 72 characters
6. Explain "what" and "why" in the body, not "how"

## Pull Request Process

1. **Update documentation** if you're changing functionality

2. **Write tests** for new features (testing infrastructure is provided)

3. **Ensure all checks pass**:
   - ESLint passes
   - Prettier formatting is correct
   - TypeScript compiles without errors

4. **Update the README.md** if needed with details of changes

5. **Get code review** from at least one maintainer

6. **Squash commits** if requested before merging

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested your changes

## Checklist
- [ ] Code follows the project's code style guidelines
- [ ] Code uses only English (no Hebrew or non-ASCII identifiers)
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated (if applicable)
```

## Testing Guidelines

### Testing Strategy

This project provides testing infrastructure but no pre-written tests. Contributors should:

1. **Write comprehensive tests** for all new features
2. **Follow AAA pattern**: Arrange, Act, Assert
3. **Use meaningful test names**: `it('should return null when queue is empty')`
4. **Test edge cases**: Empty inputs, null values, timeout scenarios

### Testing Tools

**Backend:**
- Jest (unit tests)
- Supertest (API integration tests)

**Frontend:**
- Vitest (unit tests)
- React Testing Library (component tests)
- Playwright (E2E tests)

### Test Structure

```typescript
describe('QueueService', () => {
  describe('dequeue', () => {
    it('should assign the next available image to user', async () => {
      // Arrange
      const mockRepository = createMockRepository();
      const service = new QueueService(mockRepository, logger);

      // Act
      const result = await service.dequeue('user123');

      // Assert
      expect(result).toBeDefined();
      expect(result.status).toBe(ImageStatus.PROCESSING);
    });

    it('should return null when queue is empty', async () => {
      // Arrange
      const emptyRepository = createEmptyRepository();
      const service = new QueueService(emptyRepository, logger);

      // Act
      const result = await service.dequeue('user123');

      // Assert
      expect(result).toBeNull();
    });
  });
});
```

See [docs/development/testing.md](docs/development/testing.md) for detailed testing guidelines.

## Questions?

If you have questions or need clarification:

1. Check the [documentation](docs/README.md)
2. Search existing issues
3. Open a new issue with the "question" label

---

Thank you for contributing to the Face Recognition QA System!
