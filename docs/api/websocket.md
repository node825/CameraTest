# WebSocket API

Real-time communication using Socket.io for live updates and notifications.

## Connection

**URL**: `ws://localhost:3000` or `http://localhost:3000`

**Authentication**: Required - JWT token must be provided during connection

### Client Connection

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token',
  },
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

## Client → Server Events

### join-room

Join a specific room to receive targeted updates.

```javascript
socket.emit('join-room', 'system-stats');
```

**Available Rooms**:

- `system-stats` - System-wide statistics updates
- `queue` - Queue status updates
- `user:{userId}` - User-specific updates

### leave-room

Leave a room to stop receiving updates.

```javascript
socket.emit('leave-room', 'system-stats');
```

## Server → Client Events

### image:assigned

Emitted when an image is assigned to a user.

```javascript
socket.on('image:assigned', (event) => {
  console.log('Image assigned:', event);
});
```

**Event Data**:

```json
{
  "type": "image:assigned",
  "image": {
    "id": "img-1",
    "fileName": "face_001.jpg",
    "imageUrl": "https://example.com/images/face_001.jpg",
    "status": "processing",
    "assignedTo": "user-1",
    "assignedAt": "2024-01-15T10:30:00.000Z"
  },
  "userId": "user-1",
  "queueStatus": {
    "waitingCount": 14,
    "processingCount": 3,
    "completedCount": 3,
    "totalCount": 20
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### image:processed

Emitted when an image processing is completed (matched, not matched, or skipped).

```javascript
socket.on('image:processed', (event) => {
  console.log('Image processed:', event);
});
```

**Event Data** (matched):

```json
{
  "type": "image:matched",
  "imageId": "img-1",
  "result": "John Doe",
  "processedBy": "user-1",
  "processingTime": 15000,
  "timestamp": "2024-01-15T10:30:15.000Z"
}
```

**Event Data** (not matched):

```json
{
  "type": "image:not_matched",
  "imageId": "img-1",
  "processedBy": "user-1",
  "processingTime": 12000,
  "timestamp": "2024-01-15T10:30:12.000Z"
}
```

**Event Data** (skipped):

```json
{
  "type": "image:skipped",
  "imageId": "img-1",
  "skippedBy": "user-1",
  "timestamp": "2024-01-15T10:30:08.000Z"
}
```

### queue:updated

Emitted when the queue status changes.

```javascript
socket.on('queue:updated', (event) => {
  console.log('Queue updated:', event);
});
```

**Event Data**:

```json
{
  "type": "queue:updated",
  "queueStatus": {
    "waitingCount": 14,
    "processingCount": 3,
    "completedCount": 3,
    "totalCount": 20,
    "activeUsers": [
      {
        "userId": "user-1",
        "displayName": "David Cohen",
        "imageId": "img-5",
        "assignedAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### user:activity

Emitted when a user's activity state changes.

```javascript
socket.on('user:activity', (event) => {
  console.log('User activity:', event);
});
```

**Event Data**:

```json
{
  "type": "user:activity",
  "userId": "user-1",
  "action": "started_processing",
  "imageId": "img-5",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### image:timeout

Emitted when an image processing times out.

```javascript
socket.on('image:timeout', (event) => {
  console.log('Image timeout:', event);
});
```

**Event Data**:

```json
{
  "type": "image:timeout",
  "imageId": "img-5",
  "previousAssignee": "user-1",
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

### image:added

Emitted when a new image is added to the system.

```javascript
socket.on('image:added', (event) => {
  console.log('Image added:', event);
});
```

**Event Data**:

```json
{
  "type": "image:added",
  "image": {
    "id": "img-21",
    "fileName": "face_021.jpg",
    "imageUrl": "https://example.com/images/face_021.jpg",
    "status": "waiting"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### user:connected

Emitted when a user connects to the WebSocket.

```javascript
socket.on('user:connected', (event) => {
  console.log('User connected:', event);
});
```

**Event Data**:

```json
{
  "type": "user:connected",
  "userId": "user-2",
  "username": "sarah",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### user:disconnected

Emitted when a user disconnects from the WebSocket.

```javascript
socket.on('user:disconnected', (event) => {
  console.log('User disconnected:', event);
});
```

**Event Data**:

```json
{
  "type": "user:disconnected",
  "userId": "user-2",
  "username": "sarah",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

### stats:updated

Emitted when system statistics are updated.

```javascript
socket.on('stats:updated', (event) => {
  console.log('Stats updated:', event);
});
```

**Event Data**:

```json
{
  "type": "stats:updated",
  "systemStats": {
    "totalImages": 20,
    "waitingCount": 14,
    "processingCount": 3,
    "completedCount": 3,
    "matchedCount": 2,
    "notMatchedCount": 1,
    "skippedCount": 0,
    "activeUserCount": 3
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Event Flow Examples

### Image Processing Flow

```
1. User A: GET /api/images/next
   → Server: image:assigned (to User A)
   → All: queue:updated

2. User A: POST /api/images/:id/result
   → All: image:processed
   → All: queue:updated
   → All: stats:updated
```

### Timeout Flow

```
1. User A: GET /api/images/next
   → Server: image:assigned

2. [60 seconds pass]
   → All: image:timeout
   → All: queue:updated
```

### Multi-User Flow

```
User A: GET /api/images/next → gets img-1
User B: GET /api/images/next → gets img-2
User C: GET /api/images/next → gets img-3

All users receive:
- queue:updated (3 times)
- user:activity (3 times)
```

## Connection Management

### Reconnection

Socket.io handles automatic reconnection with exponential backoff:

- Initial delay: 1 second
- Maximum delay: 5 seconds
- Maximum attempts: 5

### Heartbeat

The client and server exchange ping/pong messages every 25 seconds to maintain the connection.

### Authentication Middleware

WebSocket connections are authenticated using the JWT token. If authentication fails:

- Connection is rejected
- Client receives an error event
- Client must re-authenticate with a valid token

## Best Practices

1. **Always handle disconnection**: Implement reconnection logic
2. **Use rooms wisely**: Only join rooms you need
3. **Clean up listeners**: Remove event listeners when component unmounts
4. **Handle errors**: Listen for 'error' events
5. **Debounce updates**: Avoid overwhelming the UI with rapid updates

## Error Handling

```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
});
```

## Testing WebSocket Events

You can test WebSocket events using the browser console:

```javascript
// In browser console
socket.emit('join-room', 'queue');

// Listen for events
socket.on('queue:updated', (data) => console.log(data));
```
