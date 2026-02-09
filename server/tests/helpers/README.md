# Test Helpers

This directory contains utility functions and helpers for writing tests.

## Purpose

Test helpers provide reusable functionality for:
- Setting up test data
- Creating mock objects
- Making authenticated requests
- Resetting database state
- Common test assertions

## Example Helpers

You can create helpers such as:

- `testServer.ts` - Setup Express app for testing
- `authHelpers.ts` - Generate test tokens and users
- `dataHelpers.ts` - Reset and seed test data
- `requestHelpers.ts` - Supertest request builders

## Usage

Import helpers in your test files:

```typescript
import { createTestServer } from './helpers/testServer';
import { generateTestToken } from './helpers/authHelpers';
```

**Note**: Actual helper implementations are left for the QA candidate to write.
