# Testing Guide

This guide describes the testing infrastructure and strategy for the Face Recognition QA System.

## Overview

This project provides **testing infrastructure only** - no pre-written tests are included. Writing comprehensive tests is part of the QA assessment process.

## Testing Philosophy

The testing infrastructure supports multiple levels of testing:

1. **Unit Tests** - Test individual functions, classes, and components in isolation
2. **Integration Tests** - Test interactions between multiple components
3. **End-to-End Tests** - Test complete user workflows through the UI

## Testing Stack

### Backend Testing

#### Frameworks and Tools

- **Jest** - Testing framework
- **Supertest** - HTTP assertion library for testing Express endpoints
- **ts-jest** - TypeScript support for Jest

#### Test Structure

```
server/tests/
├── unit/                  # Unit tests for individual components
│   ├── services/         # Service layer tests
│   ├── repositories/     # Repository tests
│   ├── utils/            # Utility function tests
│   └── validators/       # Validation schema tests
├── integration/          # Integration tests
│   ├── api/             # API endpoint tests
│   └── socket/          # WebSocket tests
└── helpers/             # Test utilities and fixtures
    ├── fixtures.ts      # Mock data
    ├── testUtils.ts     # Helper functions
    └── setup.ts         # Test environment setup
```

#### Running Backend Tests

```bash
# Run all tests
cd server
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch

# Run specific test file
npm test -- queueService.test.ts
```

### Frontend Testing

#### Frameworks and Tools

- **Vitest** - Fast unit test framework for Vite projects
- **React Testing Library** - React component testing utilities
- **Playwright** - End-to-end testing framework
- **@testing-library/user-event** - User interaction simulation

#### Test Structure

```
client/tests/
├── unit/                  # Unit tests
│   ├── components/       # Component tests
│   ├── hooks/           # Custom hook tests
│   ├── stores/          # State management tests
│   └── utils/           # Utility function tests
├── e2e/                  # End-to-end tests
│   ├── auth.spec.ts     # Authentication flows
│   ├── queue.spec.ts    # Queue operations
│   └── image.spec.ts    # Image processing
└── helpers/             # Test utilities
    ├── mockData.ts      # Mock data
    ├── renderUtils.tsx  # Render helpers
    └── setup.ts         # Test setup
```

#### Running Frontend Tests

```bash
# Run unit tests
cd client
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e

# Run E2E in UI mode (interactive)
npm run test:e2e:ui
```

## Test Writing Guidelines

### General Principles

1. **Test Behavior, Not Implementation** - Focus on what the code does, not how it does it
2. **Write Descriptive Test Names** - Test names should clearly describe what is being tested
3. **Arrange-Act-Assert Pattern** - Structure tests clearly
4. **Test Edge Cases** - Don't just test the happy path
5. **Keep Tests Independent** - Each test should run in isolation

### Backend Testing Examples

#### Unit Test Structure

```typescript
// server/tests/unit/services/queueService.test.ts
import { QueueService } from '../../../src/services/queueService';
import { IImageRepository } from '../../../src/repositories/interfaces';
import { ILogger } from '../../../src/models/types';

describe('QueueService', () => {
  let queueService: QueueService;
  let mockImageRepository: jest.Mocked<IImageRepository>;
  let mockLogger: jest.Mocked<ILogger>;

  beforeEach(() => {
    // Arrange: Set up test dependencies
    mockImageRepository = {
      findWaiting: jest.fn(),
      update: jest.fn(),
      // ... other methods
    } as jest.Mocked<IImageRepository>;

    mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as jest.Mocked<ILogger>;

    queueService = new QueueService(mockImageRepository, mockLogger);
  });

  describe('getNextImage', () => {
    it('should return the next waiting image', async () => {
      // Arrange
      const mockImage = { id: '1', status: 'waiting', /* ... */ };
      mockImageRepository.findWaiting.mockResolvedValue([mockImage]);
      mockImageRepository.update.mockResolvedValue(mockImage);

      // Act
      const result = await queueService.getNextImage('user-1');

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe('1');
      expect(mockImageRepository.update).toHaveBeenCalledWith('1', {
        status: 'processing',
        assignedTo: 'user-1',
        assignedAt: expect.any(String),
      });
    });

    it('should throw QueueEmptyError when no images available', async () => {
      // Arrange
      mockImageRepository.findWaiting.mockResolvedValue([]);

      // Act & Assert
      await expect(queueService.getNextImage('user-1')).rejects.toThrow('QueueEmptyError');
    });
  });
});
```

#### Integration Test Structure

```typescript
// server/tests/integration/api/images.test.ts
import request from 'supertest';
import { app } from '../../../src/app';
import { generateToken } from '../../helpers/testUtils';

describe('POST /api/images/next', () => {
  let authToken: string;

  beforeAll(async () => {
    // Set up test user and get auth token
    authToken = generateToken({ id: 'user-1', username: 'testuser' });
  });

  it('should return next image from queue', async () => {
    // Act
    const response = await request(app)
      .post('/api/images/next')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    // Assert
    expect(response.body.success).toBe(true);
    expect(response.body.data.image).toBeDefined();
    expect(response.body.data.queueStatus).toBeDefined();
  });

  it('should return 401 without authentication', async () => {
    // Act
    const response = await request(app)
      .post('/api/images/next')
      .expect(401);

    // Assert
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });
});
```

### Frontend Testing Examples

#### Component Test Structure

```typescript
// client/tests/unit/components/ImageViewer.test.tsx
import { render, screen } from '@testing-library/react';
import { ImageViewer } from '../../../src/components/images/ImageViewer';
import { FaceImage } from '@face-recognition-qa/shared';

describe('ImageViewer', () => {
  const mockImage: FaceImage = {
    id: '1',
    fileName: 'test.jpg',
    imageUrl: '/images/test.jpg',
    status: 'processing',
    assignedTo: 'user-1',
    assignedAt: new Date().toISOString(),
    // ... other fields
  };

  it('should render image with filename', () => {
    // Act
    render(<ImageViewer image={mockImage} timeRemaining={45} />);

    // Assert
    expect(screen.getByAltText('test.jpg')).toBeInTheDocument();
    expect(screen.getByText(/test.jpg/i)).toBeInTheDocument();
  });

  it('should display countdown timer', () => {
    // Act
    render(<ImageViewer image={mockImage} timeRemaining={45} />);

    // Assert
    expect(screen.getByText(/45/)).toBeInTheDocument();
  });

  it('should show loading state when no image provided', () => {
    // Act
    render(<ImageViewer image={null} timeRemaining={0} />);

    // Assert
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});
```

#### Hook Test Structure

```typescript
// client/tests/unit/hooks/useAuth.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '../../../src/hooks/useAuth';
import { authService } from '../../../src/services/authService';

jest.mock('../../../src/services/authService');

describe('useAuth', () => {
  it('should login successfully', async () => {
    // Arrange
    const mockUser = { id: '1', username: 'testuser' };
    (authService.login as jest.Mock).mockResolvedValue({
      token: 'test-token',
      user: mockUser,
    });

    // Act
    const { result } = renderHook(() => useAuth());
    await result.current.login('testuser', 'password');

    // Assert
    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });
});
```

#### E2E Test Structure

```typescript
// client/tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should login with valid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('http://localhost:5173');

    // Fill in credentials
    await page.fill('input[name="username"]', 'david');
    await page.fill('input[name="password"]', '1234');

    // Submit form
    await page.click('button[type="submit"]');

    // Verify redirect to dashboard
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(page.locator('text=Welcome')).toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('http://localhost:5173');

    // Fill in invalid credentials
    await page.fill('input[name="username"]', 'invalid');
    await page.fill('input[name="password"]', 'wrong');

    // Submit form
    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.locator('text=/invalid.*credentials/i')).toBeVisible();
  });
});
```

## Testing Best Practices

### Mocking Guidelines

1. **Mock External Dependencies** - Always mock HTTP requests, database calls, and external services
2. **Use Dependency Injection** - Makes mocking easier and tests more reliable
3. **Clear Mock Data** - Reset mocks between tests to avoid interference

### Coverage Goals

While coverage isn't everything, aim for:

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: All critical user flows
- **E2E Tests**: All major user journeys

### Test Data Management

1. **Use Fixtures** - Create reusable test data in fixture files
2. **Factory Functions** - Create functions to generate test data
3. **Reset State** - Always reset data between tests

Example fixture:

```typescript
// server/tests/helpers/fixtures.ts
export const createMockUser = (overrides = {}) => ({
  id: 'test-user-1',
  username: 'testuser',
  displayName: 'Test User',
  password: 'hashedpassword',
  role: 'user' as const,
  createdAt: new Date().toISOString(),
  lastLoginAt: null,
  ...overrides,
});

export const createMockImage = (overrides = {}) => ({
  id: 'test-image-1',
  fileName: 'test.jpg',
  imageUrl: '/images/test.jpg',
  status: 'waiting' as const,
  assignedTo: null,
  assignedAt: null,
  processedAt: null,
  result: null,
  processedBy: null,
  createdAt: new Date().toISOString(),
  ...overrides,
});
```

## WebSocket Testing

Testing WebSocket functionality requires special handling:

```typescript
// server/tests/integration/socket/socketHandler.test.ts
import { io as ioClient, Socket as ClientSocket } from 'socket.io-client';
import { createServer } from 'http';
import { app } from '../../../src/app';

describe('WebSocket Events', () => {
  let httpServer: any;
  let clientSocket: ClientSocket;

  beforeAll((done) => {
    httpServer = createServer(app);
    httpServer.listen(() => {
      const port = httpServer.address().port;
      clientSocket = ioClient(`http://localhost:${port}`);
      clientSocket.on('connect', done);
    });
  });

  afterAll(() => {
    clientSocket.close();
    httpServer.close();
  });

  it('should emit queue:updated event', (done) => {
    // Listen for event
    clientSocket.on('queue:updated', (data) => {
      expect(data.queueStatus).toBeDefined();
      done();
    });

    // Trigger action that emits event
    // ... perform action
  });
});
```

## Continuous Testing

### Watch Mode

Use watch mode during development for instant feedback:

```bash
# Backend
cd server
npm run test:watch

# Frontend
cd client
npm run test:watch
```

### Pre-commit Testing

Consider adding tests to pre-commit hooks:

```bash
# .husky/pre-commit
npm test
```

## Testing Checklist

When writing tests for this system, ensure you cover:

### Backend

- [ ] Authentication flow (login, logout, token validation)
- [ ] Queue operations (get next image, submit result, skip)
- [ ] Timeout handling (images return to queue after timeout)
- [ ] Concurrent user handling (multiple users processing simultaneously)
- [ ] Error scenarios (empty queue, invalid credentials, etc.)
- [ ] WebSocket events (all real-time updates)
- [ ] Statistics calculation (user stats, system stats)

### Frontend

- [ ] Login/logout flows
- [ ] Image display and processing
- [ ] Action buttons (match, not match, skip)
- [ ] Countdown timer
- [ ] Real-time updates via WebSocket
- [ ] Statistics display
- [ ] Error handling and display
- [ ] Loading states
- [ ] Responsive layout

### Integration

- [ ] Complete user journey (login to processing to logout)
- [ ] Multi-user scenarios
- [ ] Timeout recovery
- [ ] Connection loss and reconnection
- [ ] Data consistency

## Resources

### Documentation

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)

### Related Documentation

- [Architecture Overview](../architecture/overview.md) - Understand system structure
- [API Documentation](../api/README.md) - Learn API endpoints for integration tests
- [Troubleshooting Guide](./troubleshooting.md) - Common testing issues

## Notes

Remember: This project intentionally provides **infrastructure only**. Writing comprehensive tests is part of the QA assessment. Focus on:

1. Understanding the system architecture
2. Identifying test scenarios
3. Writing clear, maintainable tests
4. Achieving good coverage of critical paths
5. Testing edge cases and error conditions
