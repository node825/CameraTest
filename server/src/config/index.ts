/**
 * Configuration management for the server application.
 *
 * Loads configuration from environment variables with fallback defaults.
 */

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config();

/**
 * Server configuration interface.
 */
interface IServerConfig {
  node: {
    env: string;
  };
  server: {
    port: number;
    host: string;
  };
  cors: {
    origin: string;
    credentials: boolean;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  queue: {
    imageProcessingTimeout: number;
    maxQueueSize: number;
  };
  logger: {
    level: string;
    dir: string;
    maxSize: number;
    maxFiles: number;
  };
  data: {
    usersFile: string;
    imagesFile: string;
  };
}

/**
 * Application configuration loaded from environment variables.
 */
export const config: IServerConfig = {
  node: {
    env: process.env.NODE_ENV || 'development',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: process.env.CORS_CREDENTIALS === 'true' || true,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  queue: {
    imageProcessingTimeout: parseInt(
      process.env.IMAGE_PROCESSING_TIMEOUT || '60000',
      10
    ),
    maxQueueSize: parseInt(process.env.MAX_QUEUE_SIZE || '1000', 10),
  },
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || 'logs',
    maxSize: parseInt(process.env.LOG_MAX_SIZE || '10485760', 10), // 10MB
    maxFiles: parseInt(process.env.LOG_MAX_FILES || '5', 10),
  },
  data: {
    usersFile:
      process.env.USERS_DATA_FILE ||
      path.join(__dirname, '../../data/users.json'),
    imagesFile:
      process.env.IMAGES_DATA_FILE ||
      path.join(__dirname, '../../data/images.json'),
  },
};

/**
 * Validates the configuration and throws an error if required values are missing.
 */
export function validateConfig(): void {
  if (
    !config.jwt.secret ||
    config.jwt.secret === 'default-secret-change-in-production'
  ) {
    console.warn(
      'WARNING: Using default JWT secret. Set JWT_SECRET in production!'
    );
  }

  if (config.queue.imageProcessingTimeout < 1000) {
    throw new Error('IMAGE_PROCESSING_TIMEOUT must be at least 1000ms');
  }

  if (config.queue.maxQueueSize < 1) {
    throw new Error('MAX_QUEUE_SIZE must be at least 1');
  }

  if (config.server.port < 1 || config.server.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }
}

/**
 * Returns whether the application is running in production mode.
 */
export function isProduction(): boolean {
  return config.node.env === 'production';
}

/**
 * Returns whether the application is running in development mode.
 */
export function isDevelopment(): boolean {
  return config.node.env === 'development';
}

/**
 * Returns whether the application is running in test mode.
 */
export function isTest(): boolean {
  return config.node.env === 'test';
}
