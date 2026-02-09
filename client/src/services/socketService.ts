import { io, type Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents } from '@shared/types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

/**
 * WebSocket service for real-time communication with the server.
 * Manages socket connection and event handling.
 */
class SocketService {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null =
    null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  /**
   * Connects to the WebSocket server with authentication.
   *
   * @param token - JWT authentication token
   */
  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupEventHandlers();
  }

  /**
   * Sets up connection event handlers.
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.disconnect();
      }
    });
  }

  /**
   * Disconnects from the WebSocket server.
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Registers an event listener for a specific server event.
   *
   * @param event - The event name to listen for
   * @param handler - The callback function to handle the event
   */
  on<T extends keyof ServerToClientEvents>(
    event: T,
    handler: ServerToClientEvents[T]
  ): void {
    if (this.socket) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.socket.on(event, handler as any);
    }
  }

  /**
   * Removes an event listener for a specific server event.
   *
   * @param event - The event name to stop listening for
   * @param handler - The callback function to remove (optional)
   */
  off<T extends keyof ServerToClientEvents>(
    event: T,
    handler?: ServerToClientEvents[T]
  ): void {
    if (this.socket) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.socket.off(event, handler as any);
    }
  }

  /**
   * Emits an event to the server.
   *
   * @param event - The event name to emit
   * @param args - The event arguments
   */
  emit<T extends keyof ClientToServerEvents>(
    event: T,
    ...args: Parameters<ClientToServerEvents[T]>
  ): void {
    if (this.socket) {
      this.socket.emit(event, ...args);
    }
  }

  /**
   * Joins a socket room for receiving specific updates.
   *
   * @param roomName - The name of the room to join
   */
  joinRoom(roomName: string): void {
    this.emit('join-room', roomName);
  }

  /**
   * Leaves a socket room.
   *
   * @param roomName - The name of the room to leave
   */
  leaveRoom(roomName: string): void {
    this.emit('leave-room', roomName);
  }

  /**
   * Checks if the socket is currently connected.
   *
   * @returns True if connected, false otherwise
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Gets the socket instance.
   *
   * @returns The socket instance or null if not connected
   */
  getSocket(): Socket<ServerToClientEvents, ClientToServerEvents> | null {
    return this.socket;
  }
}

export const socketService = new SocketService();
export default socketService;
