# Images API

Endpoints for image processing and queue management.

## GET /api/images/next

Get the next available image from the queue and assign it to the current user.

**Authentication**: Required
**Authorization**: All authenticated users

### Request

```http
GET /api/images/next
Authorization: Bearer <token>
```

### Response

**Success (200)** - Image assigned:

```json
{
  "success": true,
  "data": {
    "id": "img-1",
    "fileName": "face_001.jpg",
    "imageUrl": "https://example.com/images/face_001.jpg",
    "status": "processing",
    "assignedTo": "user-1",
    "assignedAt": "2024-01-15T10:30:00.000Z",
    "processedAt": null,
    "result": null,
    "processedBy": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Success (200)** - Queue empty:

```json
{
  "success": true,
  "data": null,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error (409)** - User already processing:

```json
{
  "success": false,
  "error": {
    "code": "USER_ALREADY_PROCESSING",
    "message": "User is already processing an image"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## POST /api/images/:imageId/result

Submit a match result for an image.

**Authentication**: Required
**Authorization**: User must be assigned to this image

### Request

```http
POST /api/images/img-1/result
Authorization: Bearer <token>
Content-Type: application/json

{
  "result": "matched"
}
```

**Parameters**:

- `result`: `"matched"` or `"not_matched"`

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "id": "img-1",
    "fileName": "face_001.jpg",
    "imageUrl": "https://example.com/images/face_001.jpg",
    "status": "matched",
    "assignedTo": null,
    "assignedAt": null,
    "processedAt": "2024-01-15T10:31:00.000Z",
    "result": "John Doe",
    "processedBy": "user-1",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

## POST /api/images/:imageId/skip

Skip an image without providing a result.

**Authentication**: Required
**Authorization**: User must be assigned to this image

### Request

```http
POST /api/images/img-1/skip
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "id": "img-1",
    "status": "waiting",
    "assignedTo": null,
    "assignedAt": null
  },
  "timestamp": "2024-01-15T10:31:00.000Z"
}
```

## GET /api/images

Get all images in the system.

**Authentication**: Required
**Authorization**: Admin only

### Request

```http
GET /api/images
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": [
    {
      "id": "img-1",
      "fileName": "face_001.jpg",
      "imageUrl": "https://example.com/images/face_001.jpg",
      "status": "waiting",
      "assignedTo": null,
      "assignedAt": null,
      "processedAt": null,
      "result": null,
      "processedBy": null,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## GET /api/images/:imageId

Get a specific image by ID.

**Authentication**: Required
**Authorization**: All authenticated users

### Request

```http
GET /api/images/img-1
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "id": "img-1",
    "fileName": "face_001.jpg",
    "imageUrl": "https://example.com/images/face_001.jpg",
    "status": "waiting",
    "assignedTo": null,
    "assignedAt": null,
    "processedAt": null,
    "result": null,
    "processedBy": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## POST /api/images

Create a new image (admin only).

**Authentication**: Required
**Authorization**: Admin only

### Request

```http
POST /api/images
Authorization: Bearer <token>
Content-Type: application/json

{
  "fileName": "face_021.jpg",
  "imageUrl": "https://example.com/images/face_021.jpg"
}
```

### Response

**Success (201)**:

```json
{
  "success": true,
  "data": {
    "id": "img-21",
    "fileName": "face_021.jpg",
    "imageUrl": "https://example.com/images/face_021.jpg",
    "status": "waiting",
    "assignedTo": null,
    "assignedAt": null,
    "processedAt": null,
    "result": null,
    "processedBy": null,
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## DELETE /api/images/:imageId

Delete an image (admin only).

**Authentication**: Required
**Authorization**: Admin only

### Request

```http
DELETE /api/images/img-1
Authorization: Bearer <token>
```

### Response

**Success (200)**:

```json
{
  "success": true,
  "data": {
    "message": "Image deleted successfully"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Image Status Flow

```
waiting → processing → (matched | not_matched | skipped)
                    ↓
                 timeout
                    ↓
                 waiting
```

- **waiting**: Image is in queue, not assigned
- **processing**: Image is assigned to a user
- **matched**: User confirmed a match
- **not_matched**: User confirmed no match
- **skipped**: User skipped the image

## Processing Timeout

Images automatically return to "waiting" status after 60 seconds if not processed.
