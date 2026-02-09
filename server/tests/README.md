# Server Tests

This directory contains the testing infrastructure for the backend server.

## Directory Structure

```
tests/
├── unit/              # Unit tests for individual functions/classes
├── integration/       # Integration tests for API endpoints
├── helpers/           # Test utilities and helper functions
├── setup.ts           # Jest setup and configuration
└── README.md          # This file
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Test Types

### Unit Tests

Unit tests should be placed in `tests/unit/` and test individual functions, classes, or modules in isolation.

Example structure:
- `tests/unit/services/` - Service layer tests
- `tests/unit/repositories/` - Repository layer tests
- `tests/unit/utils/` - Utility function tests

### Integration Tests

Integration tests should be placed in `tests/integration/` and test API endpoints with actual HTTP requests.

Example structure:
- `tests/integration/auth.test.ts` - Authentication endpoints
- `tests/integration/images.test.ts` - Image endpoints
- `tests/integration/queue.test.ts` - Queue endpoints

## Writing Tests

**Note**: This infrastructure is provided for QA testing purposes. Writing actual tests is part of the QA assessment task.

Example test file location:
- Unit test: `tests/unit/services/authService.test.ts`
- Integration test: `tests/integration/auth.test.ts`

## Test Utilities

Helper functions for testing are available in `tests/helpers/`:
- Database helpers (reset, seed)
- Authentication helpers (create tokens, mock users)
- HTTP request helpers (supertest setup)
