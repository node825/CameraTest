import { useStatsStore } from '../stores/statsStore';

/**
 * Custom hook for statistics operations.
 * Provides access to system stats, user stats, and queue status.
 *
 * @returns Statistics state and methods
 *
 * @example
 * ```tsx
 * const { systemStats, queueStatus, fetchSystemStats } = useStats();
 *
 * useEffect(() => {
 *   fetchSystemStats();
 * }, []);
 * ```
 */
export const useStats = () => {
  const {
    systemStats,
    userStats,
    queueStatus,
    isLoading,
    error,
    fetchSystemStats,
    fetchUserStats,
    fetchQueueStatus,
    updateSystemStats,
    updateQueueStatus,
    clearError,
  } = useStatsStore();

  return {
    systemStats,
    userStats,
    queueStatus,
    isLoading,
    error,
    fetchSystemStats,
    fetchUserStats,
    fetchQueueStatus,
    updateSystemStats,
    updateQueueStatus,
    clearError,
  };
};

export default useStats;
