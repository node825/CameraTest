/**
 * Queue service.
 *
 * Manages the image processing queue, including assignment and timeout handling.
 */

import {
  FaceImage,
  ImageStatus,
  QueueStatus,
} from '@face-recognition-qa/shared';
import { IImageRepository } from '../repositories/interfaces';
import { ILogger } from '../models/types';
import { config } from '../config';
import {
  QueueEmptyError,
  ImageNotFoundError,
  InvalidOperationError,
} from '../models/errors';
import { getCurrentTimestamp, hasTimedOut } from '../utils/helpers';

/**
 * Queue service.
 */
export class QueueService {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly logger: ILogger
  ) {}

  /**
   * Get the next image from the queue for processing.
   *
   * @param userId - User ID requesting the image
   * @returns Next image to process
   * @throws {QueueEmptyError} If no images available
   */
  async getNextImage(userId: string): Promise<FaceImage> {
    this.logger.info(`Getting next image for user: ${userId}`);

    // Check if queue has timed out images and reset them
    await this.resetTimedOutImages();

    // Get waiting images
    const waitingImages = await this.imageRepository.findWaiting();

    if (waitingImages.length === 0) {
      this.logger.warn('Queue is empty - no waiting images');
      throw new QueueEmptyError();
    }

    // Get oldest waiting image (first in queue)
    const nextImage = waitingImages[0];

    // Assign image to user
    const assignedImage = await this.imageRepository.update(nextImage.id, {
      status: ImageStatus.PROCESSING,
      assignedTo: userId,
      assignedAt: getCurrentTimestamp(),
    });

    this.logger.info(`Assigned image ${assignedImage.id} to user ${userId}`, {
      imageId: assignedImage.id,
      userId,
    });

    return assignedImage;
  }

  /**
   * Submit processing result for an image.
   *
   * @param imageId - Image ID
   * @param userId - User ID submitting the result
   * @param result - Processing result (matched/not_matched)
   * @returns Updated image
   * @throws {ImageNotFoundError} If image not found
   * @throws {InvalidOperationError} If image not assigned to user
   */
  async submitResult(
    imageId: string,
    userId: string,
    result: 'matched' | 'not_matched'
  ): Promise<FaceImage> {
    this.logger.info(
      `Submitting result for image ${imageId} by user ${userId}`,
      {
        imageId,
        userId,
        result,
      }
    );

    const image = await this.imageRepository.findById(imageId);

    if (!image) {
      throw new ImageNotFoundError(imageId);
    }

    // Verify image is assigned to this user
    if (image.assignedTo !== userId) {
      throw new InvalidOperationError(
        'Cannot submit result for image not assigned to you'
      );
    }

    // Verify image is in processing state
    if (image.status !== ImageStatus.PROCESSING) {
      throw new InvalidOperationError(
        'Cannot submit result for image not in processing state'
      );
    }

    // Update image with result
    const status =
      result === 'matched' ? ImageStatus.MATCHED : ImageStatus.NOT_MATCHED;
    const updatedImage = await this.imageRepository.update(imageId, {
      status,
      result,
      processedAt: getCurrentTimestamp(),
      processedBy: userId,
    });

    this.logger.info(`Result submitted for image ${imageId}: ${result}`, {
      imageId,
      userId,
      result,
    });

    return updatedImage;
  }

  /**
   * Skip an image (mark as skipped).
   *
   * @param imageId - Image ID
   * @param userId - User ID skipping the image
   * @returns Updated image
   * @throws {ImageNotFoundError} If image not found
   * @throws {InvalidOperationError} If image not assigned to user
   */
  async skipImage(imageId: string, userId: string): Promise<FaceImage> {
    this.logger.info(`Skipping image ${imageId} by user ${userId}`, {
      imageId,
      userId,
    });

    const image = await this.imageRepository.findById(imageId);

    if (!image) {
      throw new ImageNotFoundError(imageId);
    }

    // Verify image is assigned to this user
    if (image.assignedTo !== userId) {
      throw new InvalidOperationError('Cannot skip image not assigned to you');
    }

    // Update image to skipped status
    const updatedImage = await this.imageRepository.update(imageId, {
      status: ImageStatus.SKIPPED,
      result: 'skipped',
      processedAt: getCurrentTimestamp(),
      processedBy: userId,
    });

    this.logger.info(`Image ${imageId} skipped`, { imageId, userId });

    return updatedImage;
  }

  /**
   * Get current queue status.
   *
   * @returns Queue status information
   */
  async getQueueStatus(): Promise<QueueStatus> {
    const allImages = await this.imageRepository.findAll();

    const waiting = allImages.filter(
      (img) => img.status === ImageStatus.WAITING
    ).length;
    const processing = allImages.filter(
      (img) => img.status === ImageStatus.PROCESSING
    ).length;
    const completed = allImages.filter(
      (img) =>
        img.status === ImageStatus.MATCHED ||
        img.status === ImageStatus.NOT_MATCHED ||
        img.status === ImageStatus.SKIPPED
    ).length;

    return {
      waitingCount: waiting,
      processingCount: processing,
      completedCount: completed,
      totalCount: allImages.length,
      activeUsers: [],
    };
  }

  /**
   * Reset images that have timed out.
   *
   * Images that have been in processing state for longer than the timeout
   * are reset to waiting status.
   *
   * @returns Number of images reset
   */
  async resetTimedOutImages(): Promise<number> {
    const processingImages = await this.imageRepository.findProcessing();
    let resetCount = 0;

    for (const image of processingImages) {
      if (
        image.assignedAt &&
        hasTimedOut(image.assignedAt, config.queue.imageProcessingTimeout)
      ) {
        await this.imageRepository.update(image.id, {
          status: ImageStatus.WAITING,
          assignedTo: null,
          assignedAt: null,
        });

        this.logger.warn(`Reset timed out image: ${image.id}`, {
          imageId: image.id,
          assignedTo: image.assignedTo,
          assignedAt: image.assignedAt,
        });

        resetCount++;
      }
    }

    if (resetCount > 0) {
      this.logger.info(`Reset ${resetCount} timed out images`);
    }

    return resetCount;
  }

  /**
   * Get user's current assigned image.
   *
   * @param userId - User ID
   * @returns Assigned image or null if none
   */
  async getUserAssignedImage(userId: string): Promise<FaceImage | null> {
    const assignedImages =
      await this.imageRepository.findByAssignedUser(userId);

    // Return first processing image assigned to user
    const processingImage = assignedImages.find(
      (img) => img.status === ImageStatus.PROCESSING
    );

    return processingImage || null;
  }
}
