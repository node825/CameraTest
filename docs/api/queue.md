# Queue API

Endpoints for queue status and statistics.

## GET /api/images/queue/status

Get the current status of the image processing queue.

**Authentication**: Required
**Authorization**: All authenticated users

### Request

```http
GET /api/images/queue/status
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "waitingCount": 15,
    "processingCount": 2,
    "completedCount": 3,
    "totalCount": 20,
    "activeUsers": [
      {
        "userId": "user-1",
        "displayName": "David Cohen",
        "imageId": "img-5",
        "assignedAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "userId": "user-2",
        "displayName": "Sarah Levi",
        "imageId": "img-7",
        "assignedAt": "2024-01-15T10:29:00.000Z"
      }
    ]
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

### Response Fields

- `waitingCount`: Number of images in "waiting" status
- `processingCount`: Number of images currently being processed
- `completedCount`: Number of images that have been processed (matched, not_matched, or skipped)
- `totalCount`: Total number of images in the system
- `activeUsers`: List of users currently processing images

## GET /api/stats/system

Get system-wide statistics.

**Authentication**: Required
**Authorization**: All authenticated users

### Request

```http
GET /api/stats/system
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "totalImages": 20,
    "waitingCount": 15,
    "processingCount": 2,
    "completedCount": 3,
    "matchedCount": 2,
    "notMatchedCount": 1,
    "skippedCount": 0,
    "activeUserCount": 2,
    "uptime": 3600000,
    "timestamp": "2024-01-15T10:31:00.000Z"
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

### Response Fields

- `totalImages`: Total number of images
- `waitingCount`: Images waiting to be processed
- `processingCount`: Images currently being processed
- `completedCount`: Images that have been processed
- `matchedCount`: Images marked as matched
- `notMatchedCount`: Images marked as not matched
- `skippedCount`: Images that were skipped
- `activeUserCount`: Number of users currently processing
- `uptime`: Server uptime in milliseconds
- `timestamp`: When the stats were generated

## GET /api/stats/user/:userId

Get statistics for a specific user.

**Authentication**: Required
**Authorization**: Own stats or admin

### Request

```http
GET /api/stats/user/user-1
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "userId": "user-1",
    "displayName": "David Cohen",
    "totalProcessed": 45,
    "matchedCount": 30,
    "notMatchedCount": 12,
    "skippedCount": 3,
    "averageProcessingTime": 15000,
    "lastActivityAt": "2024-01-15T10:30:00.000Z"
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

### Response Fields

- `userId`: User's unique identifier
- `displayName`: User's display name
- `totalProcessed`: Total images processed by this user
- `matchedCount`: Images marked as matched
- `notMatchedCount`: Images marked as not matched
- `skippedCount`: Images skipped
- `averageProcessingTime`: Average time to process an image (milliseconds)
- `lastActivityAt`: Timestamp of last activity

## GET /api/stats/users

Get statistics for all users.

**Authentication**: Required
**Authorization**: Admin only

### Request

```http
GET /api/stats/users
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": [
    {
      "userId": "user-1",
      "displayName": "David Cohen",
      "totalProcessed": 45,
      "matchedCount": 30,
      "notMatchedCount": 12,
      "skippedCount": 3,
      "averageProcessingTime": 15000,
      "lastActivityAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "userId": "user-2",
      "displayName": "Sarah Levi",
      "totalProcessed": 38,
      "matchedCount": 25,
      "notMatchedCount": 10,
      "skippedCount": 3,
      "averageProcessingTime": 18000,
      "lastActivityAt": "2024-01-15T10:28:00.000Z"
    }
  ],
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

## Queue Management

### Assignment Logic

1. User requests next image via `GET /api/images/next`
2. System finds first image with status "waiting"
3. Image status changes to "processing"
4. Image is assigned to user with timestamp
5. Timeout timer starts (60 seconds)

### Timeout Handling

If an image is not processed within 60 seconds:

1. Image status returns to "waiting"
2. Assignment is cleared (`assignedTo = null`)
3. Image becomes available for other users
4. WebSocket event `image:timeout` is emitted

### Concurrent Processing

- Multiple users can process different images simultaneously
- Each user can only process one image at a time
- Images cannot be assigned to multiple users
- Queue prevents race conditions with proper locking

## Performance Metrics

The system tracks:

- **Processing time**: Time from assignment to completion
- **User activity**: Last activity timestamp per user
- **Queue throughput**: Images processed per minute
- **Success rate**: Matched vs. not matched ratio
