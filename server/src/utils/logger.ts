/**
 * Logger implementation using Winston.
 *
 * Provides structured logging with different log levels and formats.
 */

import winston from 'winston';
import path from 'path';
import { ILogger } from '../models/types';
import { config } from '../config';

/**
 * Creates and configures a Winston logger instance.
 *
 * @returns Logger instance
 */
export function createLogger(): ILogger {
  // Define log format
  const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  );

  // Console format for development
  const consoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const metaStr = Object.keys(meta).length
        ? JSON.stringify(meta, null, 2)
        : '';
      return `${timestamp} [${level}]: ${message} ${metaStr}`;
    })
  );

  // Create logger instance
  const logger = winston.createLogger({
    level: config.logger.level,
    format: logFormat,
    transports: [
      // Write all logs to console
      new winston.transports.Console({
        format: consoleFormat,
      }),
      // Write all logs to combined.log
      new winston.transports.File({
        filename: path.join(config.logger.dir, 'combined.log'),
        maxsize: config.logger.maxSize,
        maxFiles: config.logger.maxFiles,
      }),
      // Write error logs to error.log
      new winston.transports.File({
        filename: path.join(config.logger.dir, 'error.log'),
        level: 'error',
        maxsize: config.logger.maxSize,
        maxFiles: config.logger.maxFiles,
      }),
    ],
  });

  return logger;
}
