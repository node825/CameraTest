# Test Helpers

This directory contains utility functions and helpers for writing React tests.

## Purpose

Test helpers provide reusable functionality for:
- Rendering components with necessary providers
- Creating mock data
- Mocking API calls
- Mocking WebSocket connections
- Common test utilities

## Example Helpers

You can create helpers such as:

- `renderWithProviders.tsx` - Render components with Router, Auth context
- `mockData.ts` - Generate mock users, images, stats
- `mockApi.ts` - Mock axios requests
- `mockSocket.ts` - Mock Socket.io connections

## Usage

Import helpers in your test files:

```typescript
import { renderWithProviders } from './helpers/renderWithProviders';
import { mockUser, mockImage } from './helpers/mockData';
```

**Note**: Actual helper implementations are left for the QA candidate to write.
