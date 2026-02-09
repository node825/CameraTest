# Authentication API

Authentication endpoints for user login and session management.

## POST /api/auth/login

Authenticate a user and receive a JWT token.

### Request

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "david",
  "password": "1234"
}
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-1",
      "username": "david",
      "displayName": "David Cohen",
      "role": "user",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastLoginAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error (401)**:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid username or password"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Notes

- Password is compared in plain text (for QA testing simplicity)
- Token expires after 7 days by default
- User's `lastLoginAt` is updated on successful login

## GET /api/auth/me

Get the currently authenticated user's information.

### Request

```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "id": "user-1",
    "username": "david",
    "displayName": "David Cohen",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-15T10:30:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error (401)**:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Authentication Flow

1. Client sends username/password to `/api/auth/login`
2. Server validates credentials
3. Server generates JWT token with user ID and role
4. Client stores token (localStorage recommended)
5. Client includes token in Authorization header for protected endpoints
6. Server validates token on each request

## Token Format

The JWT token includes:

```json
{
  "userId": "user-1",
  "username": "david",
  "role": "user",
  "iat": 1234567890,
  "exp": 1234567890
}
```

## Security Notes

- Tokens are signed with HS256 algorithm
- Token secret should be changed in production
- HTTPS should be used in production
- Password hashing is NOT implemented (intentional for QA testing)
