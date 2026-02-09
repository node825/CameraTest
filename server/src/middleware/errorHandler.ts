/**
 * Global error handling middleware.
 *
 * Catches all errors thrown in the application and returns consistent
 * error responses to the client.
 */

import { Request, Response, NextFunction } from 'express';
import { AppError } from '../models/errors';
import { ApiResponse } from '@face-recognition-qa/shared';
import { ILogger } from '../models/types';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * Global error handler middleware.
 *
 * Handles both custom AppError instances and unexpected errors.
 *
 * @param logger - Logger instance for error logging
 * @returns Express error handler middleware
 */
export function errorHandler(logger: ILogger) {
  return (
    err: Error | AppError,
    req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
  ): void => {
    // Check if error is an instance of AppError
    if (err instanceof AppError) {
      // Log application errors
      logger.warn(`Application error: ${err.message}`, {
        code: err.code,
        statusCode: err.statusCode,
        path: req.path,
        method: req.method,
        details: err.details,
      });

      // Send error response
      const response: ApiResponse = {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
        },
        timestamp: getCurrentTimestamp(),
      };

      res.status(err.statusCode).json(response);
      return;
    }

    // Handle unexpected errors
    logger.error(`Unexpected error: ${err.message}`, {
      error: err,
      path: req.path,
      method: req.method,
      stack: err.stack,
    });

    // Send generic error response (hide internal details)
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
      timestamp: getCurrentTimestamp(),
    };

    res.status(500).json(response);
  };
}

/**
 * 404 Not Found handler middleware.
 *
 * Catches requests to non-existent routes.
 *
 * @param req - Express request
 * @param res - Express response
 */
export function notFoundHandler(req: Request, res: Response): void {
  const response: ApiResponse = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.path}`,
    },
    timestamp: getCurrentTimestamp(),
  };

  res.status(404).json(response);
}
