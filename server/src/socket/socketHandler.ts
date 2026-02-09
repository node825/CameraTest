/**
 * WebSocket handler using Socket.io.
 *
 * Manages real-time communication between server and clients.
 */

import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
  FaceImage,
  QueueStatus,
  ImageStatus,
} from '@face-recognition-qa/shared';
import { ILogger, IJwtPayload } from '../models/types';
import { config } from '../config';
import { QueueService } from '../services/queueService';

/**
 * Socket.io server type with typed events.
 */
type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

/**
 * Socket.io socket type with typed events.
 */
type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

/**
 * Socket handler class.
 */
export class SocketHandler {
  private io: TypedServer;
  private readonly connectedUsers: Map<string, string>; // userId -> socketId

  constructor(
    httpServer: HttpServer,
    private readonly queueService: QueueService,
    private readonly logger: ILogger
  ) {
    this.connectedUsers = new Map();

    // Initialize Socket.io server
    this.io = new Server(httpServer, {
      cors: {
        origin: config.cors.origin,
        credentials: config.cors.credentials,
      },
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  /**
   * Setup Socket.io middleware.
   */
  private setupMiddleware(): void {
    // Authentication middleware
    this.io.use((socket: TypedSocket, next) => {
      try {
        const token = socket.handshake.auth.token as string;

        if (!token) {
          return next(new Error('Authentication token required'));
        }

        // Verify token
        const decoded = jwt.verify(token, config.jwt.secret) as IJwtPayload;

        // Attach user info to socket data
        socket.data.userId = decoded.userId;
        socket.data.username = decoded.username;
        socket.data.role = decoded.role;

        this.logger.info(`Socket authenticated: ${decoded.username}`, {
          socketId: socket.id,
          userId: decoded.userId,
        });

        next();
      } catch (error) {
        this.logger.error('Socket authentication failed', { error });
        next(new Error('Invalid authentication token'));
      }
    });
  }

  /**
   * Setup Socket.io event handlers.
   */
  private setupEventHandlers(): void {
    this.io.on('connection', (socket: TypedSocket) => {
      const userId = socket.data.userId!;
      const username = socket.data.username!;

      this.logger.info(`Client connected: ${username}`, {
        socketId: socket.id,
        userId,
      });

      // Track connected user
      this.connectedUsers.set(userId, socket.id);

      // Handle disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });

      // Handle join room
      socket.on('join-room', (roomName) => {
        this.handleJoinRoom(socket, roomName);
      });

      // Handle leave room
      socket.on('leave-room', (roomName) => {
        this.handleLeaveRoom(socket, roomName);
      });

      // Send user connected event to all clients
      this.io.emit('user:connected', {
        type: 'user:connected',
        userId,
        username,
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Handle client disconnect.
   *
   * @param socket - Socket instance
   */
  private handleDisconnect(socket: TypedSocket): void {
    const userId = socket.data.userId!;
    const username = socket.data.username!;

    this.logger.info(`Client disconnected: ${username}`, {
      socketId: socket.id,
      userId,
    });

    // Remove from connected users
    this.connectedUsers.delete(userId);

    // Notify all clients
    this.io.emit('user:disconnected', {
      type: 'user:disconnected',
      userId,
      username,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Handle join room request.
   *
   * @param socket - Socket instance
   * @param roomName - Room name to join
   */
  private handleJoinRoom(socket: TypedSocket, roomName: string): void {
    const username = socket.data.username!;

    socket.join(roomName);
    this.logger.info(`${username} joined room: ${roomName}`, {
      socketId: socket.id,
      roomName,
    });
  }

  /**
   * Handle leave room request.
   *
   * @param socket - Socket instance
   * @param roomName - Room name to leave
   */
  private handleLeaveRoom(socket: TypedSocket, roomName: string): void {
    const username = socket.data.username!;

    socket.leave(roomName);
    this.logger.info(`${username} left room: ${roomName}`, {
      socketId: socket.id,
      roomName,
    });
  }

  /**
   * Emit image assigned event to specific user.
   *
   * @param userId - User ID
   * @param image - Assigned image
   * @param queueStatus - Current queue status
   */
  async emitImageAssigned(
    userId: string,
    image: FaceImage,
    queueStatus: QueueStatus
  ): Promise<void> {
    const socketId = this.connectedUsers.get(userId);

    if (!socketId) {
      this.logger.warn(
        `Cannot emit image assigned: User ${userId} not connected`
      );
      return;
    }

    this.io.to(socketId).emit('image:assigned', {
      type: 'image:assigned',
      image,
      userId,
      queueStatus,
      timestamp: new Date().toISOString(),
    });

    this.logger.info(`Emitted image assigned event to user ${userId}`, {
      imageId: image.id,
      userId,
    });
  }

  /**
   * Emit image processed event to all clients.
   *
   * @param image - Processed image
   * @param queueStatus - Current queue status
   */
  async emitImageProcessed(
    image: FaceImage,
    queueStatus: QueueStatus
  ): Promise<void> {
    const eventType =
      image.status === ImageStatus.MATCHED
        ? 'image:matched'
        : image.status === ImageStatus.NOT_MATCHED
          ? 'image:not_matched'
          : 'image:skipped';

    this.io.emit('image:processed', {
      type: eventType,
      image,
      imageId: image.id,
      userId: image.processedBy || '',
      queueStatus,
      timestamp: new Date().toISOString(),
    } as any);

    this.logger.info('Emitted image processed event to all clients', {
      imageId: image.id,
      status: image.status,
    });
  }

  /**
   * Emit queue updated event to all clients.
   *
   * @param queueStatus - Current queue status
   */
  async emitQueueUpdated(queueStatus: QueueStatus): Promise<void> {
    this.io.emit('queue:updated', {
      type: 'queue:updated',
      queueStatus,
      timestamp: new Date().toISOString(),
    });

    this.logger.info('Emitted queue updated event to all clients', {
      waiting: queueStatus.waitingCount,
      processing: queueStatus.processingCount,
      completed: queueStatus.completedCount,
    });
  }

  /**
   * Emit stats updated event to all clients.
   */
  async emitStatsUpdated(): Promise<void> {
    this.io.emit('stats:updated', {
      type: 'stats:updated',
      timestamp: new Date().toISOString(),
    });

    this.logger.info('Emitted stats updated event to all clients');
  }

  /**
   * Get Socket.io server instance.
   *
   * @returns Socket.io server
   */
  getIO(): TypedServer {
    return this.io;
  }

  /**
   * Get connected users count.
   *
   * @returns Number of connected users
   */
  getConnectedUsersCount(): number {
    return this.connectedUsers.size;
  }

  /**
   * Check if user is connected.
   *
   * @param userId - User ID
   * @returns True if user is connected
   */
  isUserConnected(userId: string): boolean {
    return this.connectedUsers.has(userId);
  }
}
