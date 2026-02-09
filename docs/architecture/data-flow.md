# Data Flow Documentation

This document describes the request/response flows and WebSocket event patterns in the Face Recognition QA System.

## Overview

The system uses two communication channels:
1. **HTTP REST API** - Request/response for user actions
2. **WebSocket (Socket.io)** - Real-time bidirectional events

## HTTP Request/Response Flows

### 1. User Login Flow

```
┌────────┐                ┌────────┐                ┌────────┐
│ Client │                │ Server │                │  Data  │
└───┬────┘                └───┬────┘                └───┬────┘
    │                         │                         │
    │ POST /api/auth/login    │                         │
    │ {username, password}    │                         │
    ├────────────────────────>│                         │
    │                         │                         │
    │                         │ Validate credentials    │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ User data               │
    │                         │<────────────────────────┤
    │                         │                         │
    │                         │ Generate JWT token      │
    │                         │                         │
    │ {token, user}           │                         │
    │<────────────────────────┤                         │
    │                         │                         │
    │ Store token in          │                         │
    │ localStorage            │                         │
    │                         │                         │
    │ Connect WebSocket       │                         │
    │ with token              │                         │
    ├────────────────────────>│                         │
    │                         │                         │
    │ WebSocket connected     │                         │
    │<────────────────────────┤                         │
    │                         │                         │
```

**Request**:
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "david",
  "password": "1234"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-1",
      "username": "david",
      "displayName": "David Cohen",
      "role": "user"
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Response (Error)**:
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

### 2. Get Next Image Flow

```
┌────────┐                ┌────────┐                ┌────────┐
│ Client │                │ Server │                │  Queue │
└───┬────┘                └───┬────┘                └───┬────┘
    │                         │                         │
    │ POST /api/images/next   │                         │
    │ Authorization: Bearer   │                         │
    ├────────────────────────>│                         │
    │                         │                         │
    │                         │ Verify JWT token        │
    │                         │                         │
    │                         │ Reset timed out images  │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Get waiting images      │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Images list             │
    │                         │<────────────────────────┤
    │                         │                         │
    │                         │ Assign oldest to user   │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Updated image           │
    │                         │<────────────────────────┤
    │                         │                         │
    │ {image, queueStatus}    │                         │
    │<────────────────────────┤                         │
    │                         │                         │
    │ Start countdown timer   │ Emit WebSocket event    │
    │                         │ "queue:updated"         │
    │                         ├────────────────────────>│
    │                         │                         │
    │ Receive WS event        │                         │
    │<────────────────────────┤                         │
    │                         │                         │
```

**Request**:
```http
POST /api/images/next
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response**:
```json
{
  "success": true,
  "data": {
    "image": {
      "id": "img-123",
      "fileName": "face-001.jpg",
      "imageUrl": "/images/face-001.jpg",
      "status": "processing",
      "assignedTo": "user-1",
      "assignedAt": "2024-01-15T10:30:00.000Z",
      "processedAt": null,
      "result": null,
      "processedBy": null,
      "createdAt": "2024-01-15T09:00:00.000Z"
    },
    "queueStatus": {
      "waitingCount": 15,
      "processingCount": 3,
      "completedCount": 82,
      "totalCount": 100,
      "activeUsers": [...]
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 3. Submit Image Result Flow

```
┌────────┐                ┌────────┐                ┌────────┐
│ Client │                │ Server │                │  Data  │
└───┬────┘                └───┬────┘                └───┬────┘
    │                         │                         │
    │ POST /api/images/:id/   │                         │
    │      submit             │                         │
    │ {result: "matched"}     │                         │
    ├────────────────────────>│                         │
    │                         │                         │
    │                         │ Validate ownership      │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Update image status     │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Updated image           │
    │                         │<────────────────────────┤
    │                         │                         │
    │                         │ Calculate user stats    │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ User stats              │
    │                         │<────────────────────────┤
    │                         │                         │
    │ {image, queueStatus,    │                         │
    │  userStats}             │                         │
    │<────────────────────────┤                         │
    │                         │                         │
    │ Clear current image     │ Emit WebSocket events:  │
    │                         │ - "image:processed"     │
    │                         │ - "queue:updated"       │
    │                         │ - "stats:updated"       │
    │                         │                         │
    │ Receive WS events       │                         │
    │<────────────────────────┤                         │
    │                         │                         │
```

**Request**:
```http
POST /api/images/img-123/submit
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "result": "matched",
  "personName": "John Doe"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "image": {
      "id": "img-123",
      "status": "matched",
      "result": "John Doe",
      "processedAt": "2024-01-15T10:31:00.000Z",
      "processedBy": "user-1",
      ...
    },
    "queueStatus": {
      "waitingCount": 14,
      "processingCount": 2,
      "completedCount": 83,
      ...
    },
    "userStats": {
      "userId": "user-1",
      "totalProcessed": 42,
      "matchedCount": 35,
      "averageProcessingTime": 45000,
      ...
    }
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

### 4. Skip Image Flow

Similar to submit flow, but marks image as skipped.

**Request**:
```http
POST /api/images/img-123/skip
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Get Statistics Flow

```
┌────────┐                ┌────────┐                ┌────────┐
│ Client │                │ Server │                │  Data  │
└───┬────┘                └───┬────┘                └───┬────┘
    │                         │                         │
    │ GET /api/stats/system   │                         │
    ├────────────────────────>│                         │
    │                         │                         │
    │                         │ Calculate system stats  │
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Calculate all user stats│
    │                         ├────────────────────────>│
    │                         │                         │
    │                         │ Stats data              │
    │                         │<────────────────────────┤
    │                         │                         │
    │ {stats, userStats}      │                         │
    │<────────────────────────┤                         │
    │                         │                         │
```

## WebSocket Event Flows

### WebSocket Connection

```
┌────────┐                ┌────────┐
│ Client │                │ Server │
└───┬────┘                └───┬────┘
    │                         │
    │ Connect with token      │
    ├────────────────────────>│
    │                         │
    │                         │ Validate JWT token
    │                         │
    │ Connected               │
    │<────────────────────────┤
    │                         │
    │                         │ Track connection
    │                         │ (userId -> socketId)
    │                         │
    │                         │ Broadcast to all:
    │                         │ "user:connected"
    │                         │
    │ Receive event           │
    │<────────────────────────┤
    │                         │
```

**Client Code**:
```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: localStorage.getItem('auth-token')
  }
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);
});
```

### Event: image:assigned

Sent to specific user when image is assigned.

**Flow**:
```
Server: User requests next image
  ↓
Server: Assign image to user
  ↓
Server: Emit to user's socket
  ↓
Client: Receive event
  ↓
Client: Update imageStore
  ↓
Client: Component re-renders
```

**Event Data**:
```typescript
{
  type: 'image:assigned',
  image: FaceImage,
  userId: string,
  queueStatus: QueueStatus,
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('image:assigned', (event) => {
  imageStore.setCurrentImage(event.image);
  imageStore.setQueueStatus(event.queueStatus);
  imageStore.startTimer();
});
```

### Event: image:processed

Broadcast to all users when image is processed.

**Flow**:
```
Server: User submits result
  ↓
Server: Update image status
  ↓
Server: Broadcast to all clients
  ↓
All Clients: Receive event
  ↓
All Clients: Update queue status
  ↓
All Clients: UI updates
```

**Event Data**:
```typescript
{
  type: 'image:processed',
  image: FaceImage,
  imageId: string,
  userId: string,
  queueStatus: QueueStatus,
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('image:processed', (event) => {
  imageStore.setQueueStatus(event.queueStatus);
  // Show notification if desired
  toast.success(`Image processed by ${event.userId}`);
});
```

### Event: queue:updated

Broadcast when queue status changes.

**Triggers**:
- Image assigned
- Image processed
- Image skipped
- Image timeout
- New image added

**Event Data**:
```typescript
{
  type: 'queue:updated',
  queueStatus: QueueStatus,
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('queue:updated', (event) => {
  imageStore.setQueueStatus(event.queueStatus);
});
```

### Event: image:timeout

Sent when image times out.

**Flow**:
```
Server: Periodic timeout check
  ↓
Server: Detect timed out image
  ↓
Server: Reset image to waiting
  ↓
Server: Emit to affected user
  ↓
Client: Receive timeout event
  ↓
Client: Clear current image
  ↓
Client: Show notification
```

**Event Data**:
```typescript
{
  type: 'image:timeout',
  imageId: string,
  userId: string,
  queueStatus: QueueStatus,
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('image:timeout', (event) => {
  if (event.userId === currentUser.id) {
    imageStore.setCurrentImage(null);
    imageStore.stopTimer();
    toast.warning('Image timed out');
  }
  imageStore.setQueueStatus(event.queueStatus);
});
```

### Event: stats:updated

Broadcast when statistics change.

**Event Data**:
```typescript
{
  type: 'stats:updated',
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('stats:updated', () => {
  // Refresh statistics from API
  statsStore.fetchSystemStats();
  statsStore.fetchUserStats(currentUser.id);
});
```

### Event: user:connected / user:disconnected

Broadcast when users connect/disconnect.

**Event Data**:
```typescript
{
  type: 'user:connected' | 'user:disconnected',
  userId: string,
  username: string,
  timestamp: string
}
```

**Client Handler**:
```typescript
socket.on('user:connected', (event) => {
  console.log(`${event.username} joined`);
  // Update active users list
});

socket.on('user:disconnected', (event) => {
  console.log(`${event.username} left`);
  // Update active users list
});
```

## Multi-User Scenarios

### Scenario 1: Concurrent Image Processing

```
User A                    User B                    Server
  │                         │                         │
  │ Request next image      │                         │
  ├────────────────────────>│                         │
  │                         │                         │
  │ Receive Image 1         │                         │
  │<────────────────────────┤                         │
  │                         │                         │
  │                         │ Request next image      │
  │                         ├────────────────────────>│
  │                         │                         │
  │                         │ Receive Image 2         │
  │                         │<────────────────────────┤
  │                         │                         │
  │ Submit Image 1          │                         │
  ├────────────────────────>│                         │
  │                         │                         │
  │                         │ Receive WS: queue updated
  │                         │<────────────────────────┤
  │                         │                         │
  │                         │ Submit Image 2          │
  │                         ├────────────────────────>│
  │                         │                         │
  │ Receive WS: queue updated                         │
  │<────────────────────────┤                         │
  │                         │                         │
```

### Scenario 2: Image Timeout

```
User                      Server                    Timer
  │                         │                         │
  │ Request next image      │                         │
  ├────────────────────────>│                         │
  │                         │                         │
  │ Receive Image           │                         │
  │<────────────────────────┤                         │
  │                         │                         │
  │                         │ Start 60s timeout       │
  │                         ├────────────────────────>│
  │                         │                         │
  │ ... 60 seconds pass ... │                         │
  │                         │                         │
  │                         │ Timeout triggered       │
  │                         │<────────────────────────┤
  │                         │                         │
  │                         │ Reset image to waiting  │
  │                         │                         │
  │ WS: image:timeout       │                         │
  │<────────────────────────┤                         │
  │                         │                         │
  │ Clear current image     │                         │
  │ Show notification       │                         │
  │                         │                         │
```

## Error Handling Flows

### API Error Response

All errors follow consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional context"
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Client Error Handling

```
API Call
  ↓
Try/Catch
  ↓
[Error Occurred]
  ↓
Extract error message
  ↓
Update store with error
  ↓
Component displays error
  ↓
User sees error message
```

### WebSocket Error Handling

```
Connection Error
  ↓
Retry with exponential backoff
  ↓
[Max retries reached]
  ↓
Show connection error
  ↓
Provide manual reconnect button
```

## Performance Considerations

### Optimistic Updates

Update UI immediately before API response:

```typescript
// Optimistic update
imageStore.setCurrentImage(null);

// API call
await imageService.submitResult(imageId, result);

// Revert on error
if (error) {
  imageStore.setCurrentImage(previousImage);
}
```

### Debouncing

Limit frequency of operations:

```typescript
const debouncedRefresh = debounce(() => {
  statsStore.fetchSystemStats();
}, 1000);
```

### WebSocket Throttling

Limit event processing rate:

```typescript
const throttledUpdate = throttle((data) => {
  imageStore.setQueueStatus(data.queueStatus);
}, 500);

socket.on('queue:updated', throttledUpdate);
```

## Security Considerations

### JWT Token Validation

All API requests include JWT token:

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### WebSocket Authentication

Socket connections authenticated with JWT:

```typescript
const socket = io(WS_URL, {
  auth: {
    token: getAuthToken()
  }
});
```

### Auto Logout on 401

```typescript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authStore.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## Related Documentation

- [Architecture Overview](./overview.md) - System architecture
- [Backend Architecture](./backend.md) - Server implementation details
- [Frontend Architecture](./frontend.md) - Client implementation details
- [API Documentation](../api/README.md) - Complete API reference
- [WebSocket Documentation](../api/websocket.md) - WebSocket events reference
