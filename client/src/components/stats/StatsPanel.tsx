import React from 'react';
import type { SystemStats, UserStats } from '@shared/types';
import Card from '../common/Card';

/**
 * StatsPanel component props.
 */
export interface StatsPanelProps {
  systemStats: SystemStats | null;
  userStats: UserStats | null;
}

/**
 * Component displaying system and user statistics.
 *
 * @component
 * @example
 * ```tsx
 * <StatsPanel systemStats={systemStats} userStats={userStats} />
 * ```
 */
export const StatsPanel: React.FC<StatsPanelProps> = ({
  systemStats,
  userStats,
}) => {
  const formatUptime = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  return (
    <div className="space-y-4">
      {systemStats && (
        <Card title="System Statistics">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Images:</span>
              <p className="text-lg font-semibold text-gray-900">
                {systemStats.totalImages}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Active Users:</span>
              <p className="text-lg font-semibold text-gray-900">
                {systemStats.activeUserCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Matched:</span>
              <p className="text-lg font-semibold text-green-600">
                {systemStats.matchedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Not Matched:</span>
              <p className="text-lg font-semibold text-red-600">
                {systemStats.notMatchedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Skipped:</span>
              <p className="text-lg font-semibold text-yellow-600">
                {systemStats.skippedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Uptime:</span>
              <p className="text-lg font-semibold text-gray-900">
                {formatUptime(systemStats.uptime)}
              </p>
            </div>
          </div>
        </Card>
      )}

      {userStats && (
        <Card title="Your Statistics">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Processed:</span>
              <p className="text-lg font-semibold text-gray-900">
                {userStats.totalProcessed}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Matched:</span>
              <p className="text-lg font-semibold text-green-600">
                {userStats.matchedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Not Matched:</span>
              <p className="text-lg font-semibold text-red-600">
                {userStats.notMatchedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Skipped:</span>
              <p className="text-lg font-semibold text-yellow-600">
                {userStats.skippedCount}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Avg Time:</span>
              <p className="text-lg font-semibold text-gray-900">
                {userStats.averageProcessingTime
                  ? `${Math.round(userStats.averageProcessingTime / 1000)}s`
                  : 'N/A'}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Accuracy:</span>
              <p className="text-lg font-semibold text-blue-600">
                {userStats.totalProcessed > 0
                  ? `${Math.round(
                      (userStats.matchedCount / userStats.totalProcessed) * 100
                    )}%`
                  : '0%'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default StatsPanel;
