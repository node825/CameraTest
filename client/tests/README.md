# Client Tests

This directory contains the testing infrastructure for the frontend React application.

## Directory Structure

```
tests/
├── unit/              # Unit tests for components, hooks, utilities
├── e2e/               # End-to-end tests with Playwright
├── helpers/           # Test utilities and helper functions
├── setup.ts           # Vitest setup and configuration
└── README.md          # This file
```

## Running Tests

```bash
# Run unit/integration tests
npm test

# Run tests in UI mode
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests in UI mode
npm run test:e2e:ui
```

## Test Types

### Unit Tests

Unit tests should be placed in `tests/unit/` and test individual components, hooks, or utilities in isolation.

Example structure:
- `tests/unit/components/` - Component tests
- `tests/unit/hooks/` - Custom hook tests
- `tests/unit/stores/` - Zustand store tests
- `tests/unit/services/` - Service layer tests
- `tests/unit/utils/` - Utility function tests

### End-to-End Tests

E2E tests should be placed in `tests/e2e/` and test complete user workflows.

Example structure:
- `tests/e2e/auth.spec.ts` - Authentication flow
- `tests/e2e/image-processing.spec.ts` - Image processing workflow
- `tests/e2e/statistics.spec.ts` - Statistics display

## Writing Tests

**Note**: This infrastructure is provided for QA testing purposes. Writing actual tests is part of the QA assessment task.

### Component Testing Example Location

Unit test: `tests/unit/components/LoginForm.test.tsx`

### E2E Testing Example Location

E2E test: `tests/e2e/login-flow.spec.ts`

## Test Utilities

Helper functions for testing are available in `tests/helpers/`:
- Component render helpers (with providers)
- Mock data generators
- Custom testing library utilities
- Socket.io mocks

## Libraries

- **Vitest** - Fast unit test runner
- **React Testing Library** - Component testing utilities
- **Playwright** - E2E testing framework
- **@testing-library/user-event** - Simulate user interactions
- **@testing-library/jest-dom** - Custom DOM matchers
