/**
 * Server-specific type definitions.
 *
 * These types are used internally by the server and are not shared with the client.
 */

import { Request } from 'express';
import { SafeUser } from '@face-recognition-qa/shared';

/**
 * Extended Express Request with authenticated user information.
 */
export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
}

/**
 * JWT token payload structure.
 */
export interface IJwtPayload {
  userId: string;
  username: string;
  role: 'user' | 'admin';
  iat?: number;
  exp?: number;
}

/**
 * Logger interface for dependency injection.
 */
export interface ILogger {
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, error?: Error | Record<string, unknown>): void;
  debug(message: string, meta?: Record<string, unknown>): void;
}

/**
 * Processing time statistics.
 */
export interface ProcessingTimeStats {
  imageId: string;
  userId: string;
  startTime: string;
  endTime: string;
  durationMs: number;
}
