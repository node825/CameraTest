import React from 'react';
import type { QueueStatus as QueueStatusType } from '@shared/types';
import Card from '../common/Card';

/**
 * QueueStatus component props.
 */
export interface QueueStatusProps {
  queueStatus: QueueStatusType | null;
}

/**
 * Component displaying the current queue status.
 *
 * @component
 * @example
 * ```tsx
 * <QueueStatus queueStatus={queueStatus} />
 * ```
 */
export const QueueStatus: React.FC<QueueStatusProps> = ({ queueStatus }) => {
  if (!queueStatus) {
    return null;
  }

  const totalProcessed =
    queueStatus.totalCount -
    queueStatus.waitingCount -
    queueStatus.processingCount;

  const progressPercentage =
    queueStatus.totalCount > 0
      ? Math.round((totalProcessed / queueStatus.totalCount) * 100)
      : 0;

  return (
    <Card title="Queue Status">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {queueStatus.waitingCount}
            </div>
            <div className="text-sm text-gray-600">Waiting</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {queueStatus.processingCount}
            </div>
            <div className="text-sm text-gray-600">Processing</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {queueStatus.completedCount}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progress</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          <p>
            <span className="font-semibold">Total Images:</span>{' '}
            {queueStatus.totalCount}
          </p>
          {queueStatus.activeUsers && queueStatus.activeUsers.length > 0 && (
            <p className="mt-2">
              <span className="font-semibold">Active Users:</span>
              <span className="ml-2">
                {queueStatus.activeUsers.map((u) => u.displayName).join(', ')}
              </span>
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default QueueStatus;
