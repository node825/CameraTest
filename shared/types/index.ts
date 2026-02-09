/**
 * Shared TypeScript types for Face Recognition QA System
 *
 * This file contains all type definitions shared between client and server.
 * All types use English naming conventions exclusively.
 */

// ============================================================================
// ENUMS
// ============================================================================

/**
 * Represents the processing status of an image in the queue.
 */
export enum ImageStatus {
  /** Image is waiting in queue to be processed */
  WAITING = 'waiting',

  /** Image is currently being processed by a user */
  PROCESSING = 'processing',

  /** User confirmed a face match in the image */
  MATCHED = 'matched',

  /** User confirmed no face match in the image */
  NOT_MATCHED = 'not_matched',

  /** User skipped the image without processing */
  SKIPPED = 'skipped',
}

/**
 * Standardized error codes for API responses.
 */
export enum ErrorCode {
  // Authentication errors
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  SESSION_INVALID = 'SESSION_INVALID',

  // Resource errors
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  IMAGE_NOT_FOUND = 'IMAGE_NOT_FOUND',
  PERSON_NOT_FOUND = 'PERSON_NOT_FOUND',

  // Queue errors
  QUEUE_EMPTY = 'QUEUE_EMPTY',
  IMAGE_ALREADY_ASSIGNED = 'IMAGE_ALREADY_ASSIGNED',
  USER_ALREADY_PROCESSING = 'USER_ALREADY_PROCESSING',

  // Validation errors
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_IMAGE_ACTION = 'INVALID_IMAGE_ACTION',

  // System errors
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
}

// ============================================================================
// CORE ENTITY TYPES
// ============================================================================

/**
 * Represents a user in the system.
 */
export interface User {
  /** Unique identifier for the user */
  id: string;

  /** Username used for authentication (must be unique) */
  username: string;

  /** Display name shown in the UI */
  displayName: string;

  /** User password (should be hashed in production) */
  password: string;

  /** User role determining permissions */
  role: 'user' | 'admin';

  /** Timestamp when user was created */
  createdAt: string;

  /** Timestamp when user last logged in */
  lastLoginAt: string | null;
}

/**
 * Represents a face image to be processed in the queue.
 */
export interface FaceImage {
  /** Unique identifier for the image */
  id: string;

  /** Original filename of the image */
  fileName: string;

  /** URL or path to the image file */
  imageUrl: string;

  /** Current processing status of the image */
  status: ImageStatus;

  /** ID of the user currently processing this image (null if not assigned) */
  assignedTo: string | null;

  /** Timestamp when image was assigned to a user */
  assignedAt: string | null;

  /** Timestamp when image processing was completed */
  processedAt: string | null;

  /** Result of the processing (person name if matched, null otherwise) */
  result: string | null;

  /** ID of the user who processed the image */
  processedBy: string | null;

  /** Timestamp when image was added to the system */
  createdAt: string;
}

/**
 * Represents a person that can be identified in images.
 */
export interface Person {
  /** Unique identifier for the person */
  id: string;

  /** Full name of the person */
  name: string;

  /** Optional description or notes */
  description?: string;
}

// ============================================================================
// STATISTICS TYPES
// ============================================================================

/**
 * Statistics for a specific user's performance.
 */
export interface UserStats {
  /** User ID */
  userId: string;

  /** Display name of the user */
  displayName: string;

  /** Total number of images processed by this user */
  totalProcessed: number;

  /** Number of images marked as matched */
  matchedCount: number;

  /** Number of images marked as not matched */
  notMatchedCount: number;

  /** Number of images skipped */
  skippedCount: number;

  /** Average processing time in milliseconds */
  averageProcessingTime: number;

  /** Timestamp of last activity */
  lastActivityAt: string | null;
}

/**
 * System-wide statistics.
 */
export interface SystemStats {
  /** Total number of images in the system */
  totalImages: number;

  /** Number of images waiting in queue */
  waitingCount: number;

  /** Number of images currently being processed */
  processingCount: number;

  /** Number of completed images (matched + not matched + skipped) */
  completedCount: number;

  /** Number of images marked as matched */
  matchedCount: number;

  /** Number of images marked as not matched */
  notMatchedCount: number;

  /** Number of images skipped */
  skippedCount: number;

  /** Number of currently active users */
  activeUserCount: number;

  /** System uptime in milliseconds */
  uptime: number;

  /** Timestamp when stats were generated */
  timestamp: string;
}

/**
 * Current status of the image processing queue.
 */
export interface QueueStatus {
  /** Number of images waiting to be processed */
  waitingCount: number;

  /** Number of images currently being processed */
  processingCount: number;

  /** Number of images completed */
  completedCount: number;

  /** Total number of images in the system */
  totalCount: number;

  /** List of users currently processing images */
  activeUsers: Array<{
    userId: string;
    displayName: string;
    imageId: string;
    assignedAt: string;
  }>;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

/**
 * Generic API response wrapper.
 *
 * All API endpoints return responses in this format for consistency.
 *
 * @template T - The type of data returned on success
 */
export interface ApiResponse<T = unknown> {
  /** Indicates if the request was successful */
  success: boolean;

  /** Response data (present if success is true) */
  data?: T;

  /** Error information (present if success is false) */
  error?: {
    /** Standardized error code */
    code: ErrorCode | string;

    /** Human-readable error message */
    message: string;

    /** Additional error details (optional) */
    details?: Record<string, unknown>;
  };

  /** Timestamp when response was generated */
  timestamp: string;
}

// ----------------------------------------------------------------------------
// Authentication API Types
// ----------------------------------------------------------------------------

/**
 * Request body for user login.
 */
export interface LoginRequest {
  /** Username for authentication */
  username: string;

  /** User password */
  password: string;
}

/**
 * Response data for successful login.
 */
export interface LoginResponse {
  /** JWT authentication token */
  token: string;

  /** Authenticated user information */
  user: Omit<User, 'password'>;
}

/**
 * Response data for logout.
 */
export interface LogoutResponse {
  /** Confirmation message */
  message: string;
}

// ----------------------------------------------------------------------------
// Image API Types
// ----------------------------------------------------------------------------

/**
 * Response data when getting the next image from queue.
 */
export interface NextImageResponse {
  /** The assigned image, or null if queue is empty */
  image: FaceImage | null;

  /** Current queue status */
  queueStatus: QueueStatus;
}

/**
 * Request body for image processing action.
 */
export interface ImageActionRequest {
  /** The action taken on the image */
  action: 'match' | 'not_match' | 'skip';

  /** Person name if action is 'match' */
  personName?: string;
}

/**
 * Request body for submitting image processing result.
 */
export interface SubmitResultRequest {
  /** The processing result */
  result: 'matched' | 'not_matched';
}

/**
 * Request body for creating a new image.
 */
export interface CreateImageRequest {
  /** Original filename of the image */
  fileName: string;

  /** URL or path to the image file */
  imageUrl: string;
}

/**
 * Response data after processing an image.
 */
export interface ImageActionResponse {
  /** Updated image with new status */
  image: FaceImage;

  /** Updated queue status */
  queueStatus: QueueStatus;

  /** Updated user statistics */
  userStats: UserStats;
}

// ----------------------------------------------------------------------------
// Statistics API Types
// ----------------------------------------------------------------------------

/**
 * Response data for user statistics request.
 */
export interface UserStatsResponse {
  /** Statistics for the requested user */
  stats: UserStats;
}

/**
 * Response data for system statistics request.
 */
export interface SystemStatsResponse {
  /** System-wide statistics */
  stats: SystemStats;

  /** Statistics for all users */
  userStats: UserStats[];
}

// ----------------------------------------------------------------------------
// System API Types
// ----------------------------------------------------------------------------

/**
 * Response data for system health check.
 */
export interface HealthCheckResponse {
  /** System status */
  status: 'ok' | 'degraded' | 'down';

  /** System uptime in milliseconds */
  uptime: number;

  /** Current timestamp */
  timestamp: string;

  /** Component health statuses */
  components: {
    database: 'ok' | 'error';
    queue: 'ok' | 'error';
    websocket: 'ok' | 'error';
  };
}

/**
 * Request body for resetting system data.
 */
export interface ResetDataRequest {
  /** Confirmation flag (must be true) */
  confirm: boolean;
}

/**
 * Response data for reset operation.
 */
export interface ResetDataResponse {
  /** Confirmation message */
  message: string;

  /** Number of images reset */
  imagesReset: number;
}

// ============================================================================
// WEBSOCKET EVENT TYPES
// ============================================================================

/**
 * Base type for all WebSocket events.
 */
export interface BaseWebSocketEvent {
  /** Event type identifier */
  type: string;

  /** Timestamp when event was generated */
  timestamp: string;
}

/**
 * Event emitted when an image is assigned to a user.
 */
export interface ImageAssignedEvent extends BaseWebSocketEvent {
  type: 'image:assigned';

  /** The assigned image */
  image: FaceImage;

  /** ID of the user who received the image */
  userId: string;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when an image is marked as matched.
 */
export interface ImageMatchedEvent extends BaseWebSocketEvent {
  type: 'image:matched';

  /** ID of the processed image */
  imageId: string;

  /** Name of the matched person */
  personName: string;

  /** ID of the user who made the match */
  userId: string;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when an image is marked as not matched.
 */
export interface ImageNotMatchedEvent extends BaseWebSocketEvent {
  type: 'image:not_matched';

  /** ID of the processed image */
  imageId: string;

  /** ID of the user who processed the image */
  userId: string;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when an image is skipped.
 */
export interface ImageSkippedEvent extends BaseWebSocketEvent {
  type: 'image:skipped';

  /** ID of the skipped image */
  imageId: string;

  /** ID of the user who skipped the image */
  userId: string;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when queue status changes.
 */
export interface QueueUpdatedEvent extends BaseWebSocketEvent {
  type: 'queue:updated';

  /** Current queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when a user becomes active or inactive.
 */
export interface UserActivityEvent extends BaseWebSocketEvent {
  type: 'user:activity';

  /** ID of the user */
  userId: string;

  /** Display name of the user */
  displayName: string;

  /** Activity status */
  status: 'active' | 'inactive';
}

/**
 * Event emitted when an image times out and returns to queue.
 */
export interface ImageTimeoutEvent extends BaseWebSocketEvent {
  type: 'image:timeout';

  /** ID of the timed-out image */
  imageId: string;

  /** ID of the user who had the image */
  userId: string;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when a new image is added to the system.
 */
export interface ImageAddedEvent extends BaseWebSocketEvent {
  type: 'image:added';

  /** The newly added image */
  image: FaceImage;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Event emitted when a user connects.
 */
export interface UserConnectionEvent extends BaseWebSocketEvent {
  type: 'user:connected' | 'user:disconnected';

  /** ID of the user */
  userId: string;

  /** Username */
  username: string;
}

/**
 * Event emitted when statistics are updated.
 */
export interface StatsUpdatedEvent extends BaseWebSocketEvent {
  type: 'stats:updated';
}

/**
 * Event emitted when an image is processed (general form).
 */
export interface ImageProcessedEvent extends BaseWebSocketEvent {
  type: 'image:processed';

  /** The processed image */
  image: FaceImage;

  /** Updated queue status */
  queueStatus: QueueStatus;
}

/**
 * Union type of all possible WebSocket events.
 */
export type WebSocketEvent =
  | ImageAssignedEvent
  | ImageMatchedEvent
  | ImageNotMatchedEvent
  | ImageSkippedEvent
  | ImageProcessedEvent
  | QueueUpdatedEvent
  | UserActivityEvent
  | UserConnectionEvent
  | ImageTimeoutEvent
  | ImageAddedEvent
  | StatsUpdatedEvent;

// ============================================================================
// SOCKET.IO EVENT TYPES
// ============================================================================

/**
 * Client to server events.
 */
/* eslint-disable @typescript-eslint/naming-convention */
export interface ClientToServerEvents {
  /** Join a room */
  'join-room': (roomName: string) => void;

  /** Leave a room */
  'leave-room': (roomName: string) => void;
}

/**
 * Server to client events.
 */
export interface ServerToClientEvents {
  /** Image assigned to user */
  'image:assigned': (event: ImageAssignedEvent) => void;

  /** Image processed (matched, not matched, or skipped) */
  'image:processed': (
    event: ImageMatchedEvent | ImageNotMatchedEvent | ImageSkippedEvent
  ) => void;

  /** Queue status updated */
  'queue:updated': (event: QueueUpdatedEvent) => void;

  /** User activity changed */
  'user:activity': (event: UserActivityEvent) => void;

  /** Image timeout */
  'image:timeout': (event: ImageTimeoutEvent) => void;

  /** Image added to system */
  'image:added': (event: ImageAddedEvent) => void;

  /** User connected */
  'user:connected': (event: UserConnectionEvent) => void;

  /** User disconnected */
  'user:disconnected': (event: UserConnectionEvent) => void;

  /** Statistics updated */
  'stats:updated': (event: StatsUpdatedEvent) => void;
}
/* eslint-enable @typescript-eslint/naming-convention */

/**
 * Inter-server events (for Socket.io clustering).
 */
export interface InterServerEvents {
  ping: () => void;
}

/**
 * Socket data attached to each connection.
 */
export interface SocketData {
  userId: string;
  username: string;
  role: 'user' | 'admin';
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Omits password from User type for safe transmission.
 */
export type SafeUser = Omit<User, 'password'>;

/**
 * Partial image data for creation (without system-generated fields).
 */
export type CreateImageData = Pick<FaceImage, 'fileName' | 'imageUrl'> & {
  status?: ImageStatus;
};

/**
 * Partial image data for updates.
 */
export type UpdateImageData = Partial<
  Pick<
    FaceImage,
    | 'status'
    | 'assignedTo'
    | 'assignedAt'
    | 'processedAt'
    | 'result'
    | 'processedBy'
  >
>;

/**
 * Type guard to check if a value is an ImageStatus.
 */
export function isImageStatus(value: unknown): value is ImageStatus {
  return Object.values(ImageStatus).includes(value as ImageStatus);
}

/**
 * Type guard to check if a value is an ErrorCode.
 */
export function isErrorCode(value: unknown): value is ErrorCode {
  return Object.values(ErrorCode).includes(value as ErrorCode);
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Default timeout duration for image processing (60 seconds).
 */
export const IMAGE_PROCESSING_TIMEOUT = 60000;

/**
 * Maximum number of images allowed in the system.
 */
export const MAX_QUEUE_SIZE = 1000;

/**
 * Minimum processing time to be considered valid (1 second).
 */
export const MIN_PROCESSING_TIME = 1000;
