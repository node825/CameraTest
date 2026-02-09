/**
 * Main application entry point.
 *
 * Initializes Express server, Socket.io, and all services.
 */

import express, { Application } from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config, validateConfig } from './config';
import { createLogger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { UserRepository } from './repositories/userRepository';
import { ImageRepository } from './repositories/imageRepository';
import { AuthService } from './services/authService';
import { QueueService } from './services/queueService';
import { ImageService } from './services/imageService';
import { StatsService } from './services/statsService';
import { AuthController } from './controllers/authController';
import { ImageController } from './controllers/imageController';
import { StatsController } from './controllers/statsController';
import { SystemController } from './controllers/systemController';
import { createRouter } from './routes/routes';
import { SocketHandler } from './socket/socketHandler';

/**
 * Application class.
 *
 * Manages the lifecycle of the Express application and its dependencies.
 */
class App {
  private app: Application;
  private httpServer: http.Server;
  private socketHandler: SocketHandler;
  private readonly logger = createLogger();

  constructor() {
    // Validate configuration
    validateConfig();

    // Initialize Express app
    this.app = express();
    this.httpServer = http.createServer(this.app);

    // Setup dependencies
    this.setupMiddleware();
    const { queueService } = this.setupDependencies();

    // Setup Socket.io
    this.socketHandler = new SocketHandler(
      this.httpServer,
      queueService,
      this.logger
    );

    // Setup routes
    this.setupRoutes();

    // Setup error handling (must be last)
    this.setupErrorHandling();
  }

  /**
   * Setup Express middleware.
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet());

    // CORS
    this.app.use(
      cors({
        origin: config.cors.origin,
        credentials: config.cors.credentials,
      })
    );

    // Compression
    this.app.use(compression());

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging
    this.app.use(requestLogger(this.logger));

    this.logger.info('Middleware configured');
  }

  /**
   * Setup dependency injection and create service instances.
   *
   * @returns Services object
   */
  private setupDependencies() {
    // Repositories
    const userRepository = new UserRepository();
    const imageRepository = new ImageRepository();

    // Services
    const authService = new AuthService(userRepository, this.logger);
    const queueService = new QueueService(imageRepository, this.logger);
    const imageService = new ImageService(imageRepository, this.logger);
    const statsService = new StatsService(
      imageRepository,
      userRepository,
      this.logger
    );

    // Controllers
    const authController = new AuthController(authService);
    const imageController = new ImageController(queueService, imageService);
    const statsController = new StatsController(statsService);
    const systemController = new SystemController();

    this.logger.info('Dependencies initialized');

    return {
      userRepository,
      imageRepository,
      authService,
      queueService,
      imageService,
      statsService,
      authController,
      imageController,
      statsController,
      systemController,
    };
  }

  /**
   * Setup API routes.
   */
  private setupRoutes(): void {
    const dependencies = this.setupDependencies();

    // API routes
    const apiRouter = createRouter(
      dependencies.authController,
      dependencies.imageController,
      dependencies.statsController,
      dependencies.systemController
    );

    this.app.use('/api', apiRouter);

    // Root endpoint
    this.app.get('/', (_req, res) => {
      res.json({
        message: 'Face Recognition QA System API',
        version: '1.0.0',
        status: 'running',
      });
    });

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Route not found: ${req.method} ${req.path}`,
        },
        timestamp: new Date().toISOString(),
      });
    });

    this.logger.info('Routes configured');
  }

  /**
   * Setup error handling middleware.
   */
  private setupErrorHandling(): void {
    this.app.use(errorHandler(this.logger));
    this.logger.info('Error handling configured');
  }

  /**
   * Start the server.
   */
  start(): void {
    this.httpServer.listen(config.server.port, () => {
      this.logger.info(`Server started successfully`, {
        port: config.server.port,
        environment: config.node.env,
        nodeVersion: process.version,
      });

      this.logger.info(
        `HTTP server listening on http://localhost:${config.server.port}`
      );
      this.logger.info(
        `API available at http://localhost:${config.server.port}/api`
      );
      this.logger.info(
        `WebSocket server ready on ws://localhost:${config.server.port}`
      );
    });

    // Handle server errors
    this.httpServer.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        this.logger.error(`Port ${config.server.port} is already in use`);
      } else {
        this.logger.error('Server error', { error: error.message });
      }
      process.exit(1);
    });

    // Graceful shutdown
    this.setupGracefulShutdown();
  }

  /**
   * Setup graceful shutdown handlers.
   */
  private setupGracefulShutdown(): void {
    const shutdown = (signal: string) => {
      this.logger.info(`${signal} received, starting graceful shutdown`);

      this.httpServer.close(() => {
        this.logger.info('HTTP server closed');

        // Close Socket.io connections
        this.socketHandler.getIO().close(() => {
          this.logger.info('Socket.io server closed');
          process.exit(0);
        });
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        this.logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      this.logger.error('Uncaught exception', {
        error: error.message,
        stack: error.stack,
      });
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      this.logger.error('Unhandled rejection', { reason, promise });
      process.exit(1);
    });
  }

  /**
   * Get Express app instance.
   *
   * @returns Express application
   */
  getApp(): Application {
    return this.app;
  }

  /**
   * Get Socket handler instance.
   *
   * @returns Socket handler
   */
  getSocketHandler(): SocketHandler {
    return this.socketHandler;
  }
}

// Create and start application
const app = new App();
app.start();

// Export for testing
export default app;
