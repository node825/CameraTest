/**
 * Custom error classes for the application.
 *
 * All errors extend the base AppError class and include an error code
 * for consistent error handling across the API.
 */

import { ErrorCode } from '@face-recognition-qa/shared';

/**
 * Base application error class.
 *
 * All custom errors should extend this class.
 */
export class AppError extends Error {
  public readonly code: ErrorCode | string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    code: ErrorCode | string,
    statusCode: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;

    // Maintains proper stack trace for where error was thrown (V8 only)
    Error.captureStackTrace(this, this.constructor);
  }
}

// ============================================================================
// Authentication Errors
// ============================================================================

/**
 * Thrown when user provides invalid login credentials.
 */
export class InvalidCredentialsError extends AppError {
  constructor() {
    super('Invalid username or password', ErrorCode.INVALID_CREDENTIALS, 401);
  }
}

/**
 * Thrown when user is not authenticated.
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, ErrorCode.UNAUTHORIZED, 401);
  }
}

/**
 * Thrown when JWT token has expired.
 */
export class TokenExpiredError extends AppError {
  constructor() {
    super('Token has expired', ErrorCode.TOKEN_EXPIRED, 401);
  }
}

/**
 * Thrown when session is invalid or expired.
 */
export class SessionInvalidError extends AppError {
  constructor() {
    super('Session is invalid or expired', ErrorCode.SESSION_INVALID, 401);
  }
}

// ============================================================================
// Resource Errors
// ============================================================================

/**
 * Thrown when a requested user is not found.
 */
export class UserNotFoundError extends AppError {
  constructor(userId: string) {
    super(`User not found: ${userId}`, ErrorCode.USER_NOT_FOUND, 404, {
      userId,
    });
  }
}

/**
 * Thrown when a requested image is not found.
 */
export class ImageNotFoundError extends AppError {
  constructor(imageId: string) {
    super(`Image not found: ${imageId}`, ErrorCode.IMAGE_NOT_FOUND, 404, {
      imageId,
    });
  }
}

/**
 * Thrown when a requested person is not found.
 */
export class PersonNotFoundError extends AppError {
  constructor(personId: string) {
    super(`Person not found: ${personId}`, ErrorCode.PERSON_NOT_FOUND, 404, {
      personId,
    });
  }
}

// ============================================================================
// Queue Errors
// ============================================================================

/**
 * Thrown when the image queue is empty.
 */
export class QueueEmptyError extends AppError {
  constructor() {
    super('No images available in queue', ErrorCode.QUEUE_EMPTY, 404);
  }
}

/**
 * Thrown when attempting to assign an already assigned image.
 */
export class ImageAlreadyAssignedError extends AppError {
  constructor(imageId: string, assignedTo: string) {
    super(
      `Image ${imageId} is already assigned to user ${assignedTo}`,
      ErrorCode.IMAGE_ALREADY_ASSIGNED,
      409,
      { imageId, assignedTo }
    );
  }
}

/**
 * Thrown when user tries to get a new image while already processing one.
 */
export class UserAlreadyProcessingError extends AppError {
  constructor(userId: string, imageId: string) {
    super(
      `User ${userId} is already processing image ${imageId}`,
      ErrorCode.USER_ALREADY_PROCESSING,
      409,
      { userId, imageId }
    );
  }
}

// ============================================================================
// Validation Errors
// ============================================================================

/**
 * Thrown when request input validation fails.
 */
export class InvalidInputError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.INVALID_INPUT, 400, details);
  }
}

/**
 * Thrown when a required field is missing from request.
 */
export class MissingRequiredFieldError extends AppError {
  constructor(fieldName: string) {
    super(
      `Missing required field: ${fieldName}`,
      ErrorCode.MISSING_REQUIRED_FIELD,
      400,
      { fieldName }
    );
  }
}

/**
 * Thrown when an invalid image action is provided.
 */
export class InvalidImageActionError extends AppError {
  constructor(action: string) {
    super(
      `Invalid image action: ${action}. Must be 'match', 'not_match', or 'skip'`,
      ErrorCode.INVALID_IMAGE_ACTION,
      400,
      { action }
    );
  }
}

// ============================================================================
// System Errors
// ============================================================================

/**
 * Thrown when an internal server error occurs.
 */
export class InternalServerError extends AppError {
  constructor(
    message: string = 'Internal server error',
    details?: Record<string, unknown>
  ) {
    super(message, ErrorCode.INTERNAL_SERVER_ERROR, 500, details);
  }
}

/**
 * Thrown when a database operation fails.
 */
export class DatabaseError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.DATABASE_ERROR, 500, details);
  }
}

/**
 * Thrown when an operation times out.
 */
export class TimeoutError extends AppError {
  constructor(message: string = 'Operation timed out') {
    super(message, ErrorCode.TIMEOUT_ERROR, 408);
  }
}

/**
 * Thrown when an invalid operation is attempted.
 */
export class InvalidOperationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.INVALID_INPUT, 400, details);
  }
}
