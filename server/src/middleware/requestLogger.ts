/**
 * HTTP request logging middleware.
 *
 * Logs all incoming HTTP requests with timing information.
 */

import { Request, Response, NextFunction } from 'express';
import { ILogger } from '../models/types';

/**
 * Request logger middleware.
 *
 * Logs request details including method, URL, status code, and response time.
 *
 * @param logger - Logger instance
 * @returns Express middleware function
 */
export function requestLogger(logger: ILogger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startTime = Date.now();

    // Log when response finishes
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { method, originalUrl, ip } = req;
      const { statusCode } = res;

      // Determine log level based on status code
      const logLevel =
        statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info';

      const message = `${method} ${originalUrl} ${statusCode} ${duration}ms`;
      const meta = {
        method,
        url: originalUrl,
        statusCode,
        duration,
        ip,
        userAgent: req.get('user-agent'),
      };

      if (logLevel === 'error') {
        logger.error(message, meta);
      } else if (logLevel === 'warn') {
        logger.warn(message, meta);
      } else {
        logger.info(message, meta);
      }
    });

    next();
  };
}
