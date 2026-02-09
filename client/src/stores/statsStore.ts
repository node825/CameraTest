import { create } from 'zustand';
import type { SystemStats, UserStats, QueueStatus } from '@shared/types';
import api from '../services/api';
import type { ApiResponse } from '@shared/types';

/**
 * Statistics store state interface.
 */
interface StatsState {
  systemStats: SystemStats | null;
  userStats: UserStats | null;
  queueStatus: QueueStatus | null;
  isLoading: boolean;
  error: string | null;

  fetchSystemStats: () => Promise<void>;
  fetchUserStats: (userId: string) => Promise<void>;
  fetchQueueStatus: () => Promise<void>;
  updateSystemStats: (stats: SystemStats) => void;
  updateQueueStatus: (status: QueueStatus) => void;
  clearError: () => void;
}

/**
 * Zustand store for statistics state management.
 * Manages system stats, user stats, and queue status.
 */
export const useStatsStore = create<StatsState>((set) => ({
  systemStats: null,
  userStats: null,
  queueStatus: null,
  isLoading: false,
  error: null,

  /**
   * Fetches system-wide statistics.
   */
  fetchSystemStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get<ApiResponse<SystemStats>>('/stats/system');
      if (response.data.success && response.data.data) {
        set({
          systemStats: response.data.data,
          isLoading: false,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch system stats';
      set({
        isLoading: false,
        error: errorMessage,
      });
    }
  },

  /**
   * Fetches statistics for a specific user.
   *
   * @param userId - The ID of the user
   */
  fetchUserStats: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get<ApiResponse<UserStats>>(
        `/stats/user/${userId}`
      );
      if (response.data.success && response.data.data) {
        set({
          userStats: response.data.data,
          isLoading: false,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch user stats';
      set({
        isLoading: false,
        error: errorMessage,
      });
    }
  },

  /**
   * Fetches current queue status.
   */
  fetchQueueStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get<ApiResponse<QueueStatus>>(
        '/images/queue/status'
      );
      if (response.data.success && response.data.data) {
        set({
          queueStatus: response.data.data,
          isLoading: false,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch queue status';
      set({
        isLoading: false,
        error: errorMessage,
      });
    }
  },

  /**
   * Updates system stats (useful for WebSocket updates).
   *
   * @param stats - The updated system stats
   */
  updateSystemStats: (stats: SystemStats) => {
    set({ systemStats: stats });
  },

  /**
   * Updates queue status (useful for WebSocket updates).
   *
   * @param status - The updated queue status
   */
  updateQueueStatus: (status: QueueStatus) => {
    set({ queueStatus: status });
  },

  /**
   * Clears any error messages.
   */
  clearError: () => set({ error: null }),
}));

export default useStatsStore;
