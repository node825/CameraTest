/**
 * Statistics service.
 *
 * Calculates and provides system statistics and metrics.
 */

import {
  SystemStats,
  UserStats,
  ImageStatus,
  FaceImage,
} from '@face-recognition-qa/shared';
import { IImageRepository, IUserRepository } from '../repositories/interfaces';
import { ILogger } from '../models/types';
import { calculateAverage, calculateTimeDifference } from '../utils/helpers';

/**
 * Statistics service.
 */
export class StatsService {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly userRepository: IUserRepository,
    private readonly logger: ILogger
  ) {}

  /**
   * Get system-wide statistics.
   *
   * @returns System statistics
   */
  async getSystemStats(): Promise<SystemStats> {
    this.logger.info('Calculating system statistics');

    const allImages = await this.imageRepository.findAll();
    const allUsers = await this.userRepository.findAll();

    // Count images by status
    const totalImages = allImages.length;
    const processedImages = allImages.filter(
      (img) =>
        img.status === ImageStatus.MATCHED ||
        img.status === ImageStatus.NOT_MATCHED ||
        img.status === ImageStatus.SKIPPED
    );
    const waitingImages = allImages.filter(
      (img) => img.status === ImageStatus.WAITING
    );
    const processingImages = allImages.filter(
      (img) => img.status === ImageStatus.PROCESSING
    );

    // Count results
    const matchedCount = allImages.filter(
      (img) => img.status === ImageStatus.MATCHED
    ).length;
    const notMatchedCount = allImages.filter(
      (img) => img.status === ImageStatus.NOT_MATCHED
    ).length;
    const skippedCount = allImages.filter(
      (img) => img.status === ImageStatus.SKIPPED
    ).length;

    // Calculate average processing time
    const processedWithTime = processedImages.filter(
      (img) => img.assignedAt && img.processedAt
    );
    const processingTimes = processedWithTime.map((img) =>
      calculateTimeDifference(img.assignedAt!, img.processedAt!)
    );
    const averageProcessingTime =
      processingTimes.length > 0
        ? Math.round(calculateAverage(processingTimes)) // In milliseconds
        : 0;

    // Count active users (users with processed images)
    const activeUserIds = new Set(
      processedImages.map((img) => img.processedBy).filter(Boolean)
    );
    const activeUsers = activeUserIds.size;

    return {
      totalImages,
      waitingCount: waitingImages.length,
      processingCount: processingImages.length,
      completedCount: processedImages.length,
      matchedCount,
      notMatchedCount,
      skippedCount,
      activeUserCount: activeUsers,
      uptime: Math.floor(process.uptime() * 1000),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get statistics for a specific user.
   *
   * @param userId - User ID
   * @returns User statistics
   */
  async getUserStats(userId: string): Promise<UserStats> {
    this.logger.info(`Calculating statistics for user: ${userId}`);

    // Get user details
    const user = await this.userRepository.findById(userId);
    const displayName = user?.displayName || 'Unknown User';

    const allImages = await this.imageRepository.findAll();

    // Get images processed by this user
    const userImages = allImages.filter((img) => img.processedBy === userId);

    const totalProcessed = userImages.length;
    const matchedCount = userImages.filter(
      (img) => img.status === ImageStatus.MATCHED
    ).length;
    const notMatchedCount = userImages.filter(
      (img) => img.status === ImageStatus.NOT_MATCHED
    ).length;
    const skippedCount = userImages.filter(
      (img) => img.status === ImageStatus.SKIPPED
    ).length;

    // Calculate average processing time for this user
    const processedWithTime = userImages.filter(
      (img) => img.assignedAt && img.processedAt
    );
    const processingTimes = processedWithTime.map((img) =>
      calculateTimeDifference(img.assignedAt!, img.processedAt!)
    );
    const averageProcessingTime =
      processingTimes.length > 0
        ? Math.round(calculateAverage(processingTimes)) // In milliseconds
        : 0;

    // Get currently assigned image
    const currentImage = await this.getCurrentAssignedImage(userId);

    return {
      userId,
      displayName,
      totalProcessed,
      matchedCount,
      notMatchedCount,
      skippedCount,
      averageProcessingTime,
      lastActivityAt: user?.lastLoginAt || null,
    };
  }

  /**
   * Get user's currently assigned image.
   *
   * @param userId - User ID
   * @returns Currently assigned image or null
   */
  private async getCurrentAssignedImage(
    userId: string
  ): Promise<FaceImage | null> {
    const assignedImages =
      await this.imageRepository.findByAssignedUser(userId);

    // Return first processing image
    const processingImage = assignedImages.find(
      (img) => img.status === ImageStatus.PROCESSING
    );

    return processingImage || null;
  }

  /**
   * Get detailed statistics for all users.
   *
   * @returns Array of user statistics
   */
  async getAllUserStats(): Promise<UserStats[]> {
    this.logger.info('Calculating statistics for all users');

    const allUsers = await this.userRepository.findAll();
    const userStatsPromises = allUsers.map((user) =>
      this.getUserStats(user.id)
    );

    return await Promise.all(userStatsPromises);
  }
}
