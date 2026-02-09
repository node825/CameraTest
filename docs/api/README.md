# API Documentation

This directory contains comprehensive documentation for all API endpoints in the Face Recognition QA System.

## API Overview

The API follows REST principles and returns JSON responses. All endpoints use the `/api` prefix.

**Base URL**: `http://localhost:3000/api`

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow a consistent format:

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## API Sections

- [Authentication](./authentication.md) - User login and session management
- [Images](./images.md) - Image processing and queue operations
- [Queue](./queue.md) - Queue status and management
- [WebSocket](./websocket.md) - Real-time event documentation

## Test Users

| Username | Password | Role  |
| -------- | -------- | ----- |
| david    | 1234     | user  |
| sarah    | 1234     | user  |
| admin    | admin    | admin |

## Rate Limiting

Currently, there is no rate limiting implemented. This is intentional for QA testing purposes.

## Error Codes

Common error codes across all endpoints:

- `INVALID_CREDENTIALS` - Authentication failed
- `UNAUTHORIZED` - Missing or invalid token
- `TOKEN_EXPIRED` - JWT token has expired
- `INVALID_INPUT` - Request validation failed
- `INTERNAL_SERVER_ERROR` - Server error occurred

See individual endpoint documentation for specific error codes.
