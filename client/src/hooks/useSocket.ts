import { useEffect } from 'react';
import { socketService } from '../services/socketService';
import type { ServerToClientEvents } from '@shared/types';

/**
 * Custom hook for WebSocket operations.
 * Manages socket event listeners with automatic cleanup.
 *
 * @returns Socket service methods
 *
 * @example
 * ```tsx
 * const { on, off, emit } = useSocket();
 *
 * useEffect(() => {
 *   const handleImageAssigned = (event) => {
 *     console.log('New image assigned:', event);
 *   };
 *
 *   on('image:assigned', handleImageAssigned);
 *
 *   return () => {
 *     off('image:assigned', handleImageAssigned);
 *   };
 * }, [on, off]);
 * ```
 */
export const useSocket = () => {
  return {
    on: socketService.on.bind(socketService),
    off: socketService.off.bind(socketService),
    emit: socketService.emit.bind(socketService),
    isConnected: socketService.isConnected.bind(socketService),
    joinRoom: socketService.joinRoom.bind(socketService),
    leaveRoom: socketService.leaveRoom.bind(socketService),
  };
};

/**
 * Custom hook for listening to a specific WebSocket event.
 * Automatically handles subscription and cleanup.
 *
 * @param event - The event name to listen for
 * @param handler - The callback function to handle the event
 *
 * @example
 * ```tsx
 * useSocketEvent('image:assigned', (event) => {
 *   console.log('Image assigned:', event);
 *   setCurrentImage(event.image);
 * });
 * ```
 */
export const useSocketEvent = <T extends keyof ServerToClientEvents>(
  event: T,
  handler: ServerToClientEvents[T]
) => {
  useEffect(() => {
    socketService.on(event, handler);

    return () => {
      socketService.off(event, handler);
    };
  }, [event, handler]);
};

export default useSocket;
