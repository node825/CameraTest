/**
 * Image service.
 *
 * Handles image-related operations and queries.
 */

import { FaceImage, ImageStatus } from '@face-recognition-qa/shared';
import { IImageRepository } from '../repositories/interfaces';
import { ILogger } from '../models/types';
import { ImageNotFoundError } from '../models/errors';

/**
 * Image service.
 */
export class ImageService {
  constructor(
    private readonly imageRepository: IImageRepository,
    private readonly logger: ILogger
  ) {}

  /**
   * Get all images.
   *
   * @returns Array of all images
   */
  async getAllImages(): Promise<FaceImage[]> {
    this.logger.info('Getting all images');
    return await this.imageRepository.findAll();
  }

  /**
   * Get image by ID.
   *
   * @param imageId - Image ID
   * @returns Image object
   * @throws {ImageNotFoundError} If image not found
   */
  async getImageById(imageId: string): Promise<FaceImage> {
    this.logger.info(`Getting image by ID: ${imageId}`);

    const image = await this.imageRepository.findById(imageId);

    if (!image) {
      throw new ImageNotFoundError(imageId);
    }

    return image;
  }

  /**
   * Get images by status.
   *
   * @param status - Image status
   * @returns Array of images with specified status
   */
  async getImagesByStatus(status: ImageStatus): Promise<FaceImage[]> {
    this.logger.info(`Getting images by status: ${status}`);
    return await this.imageRepository.findByStatus(status);
  }

  /**
   * Get images assigned to a user.
   *
   * @param userId - User ID
   * @returns Array of images assigned to user
   */
  async getUserImages(userId: string): Promise<FaceImage[]> {
    this.logger.info(`Getting images for user: ${userId}`);
    return await this.imageRepository.findByAssignedUser(userId);
  }

  /**
   * Get images processed by a user.
   *
   * @param userId - User ID
   * @returns Array of images processed by user
   */
  async getProcessedImagesByUser(userId: string): Promise<FaceImage[]> {
    this.logger.info(`Getting processed images by user: ${userId}`);

    const allImages = await this.imageRepository.findAll();

    return allImages.filter((img) => img.processedBy === userId);
  }

  /**
   * Create a new image entry.
   *
   * @param fileName - Image file name
   * @param imageUrl - Image URL
   * @returns Created image object
   */
  async createImage(fileName: string, imageUrl: string): Promise<FaceImage> {
    this.logger.info(`Creating new image: ${fileName}`);

    const image = await this.imageRepository.create({
      fileName,
      imageUrl,
      status: ImageStatus.WAITING,
      assignedTo: null,
      assignedAt: null,
      processedAt: null,
      result: null,
      processedBy: null,
    });

    this.logger.info(`Created image: ${image.id}`, { imageId: image.id });

    return image;
  }

  /**
   * Delete an image.
   *
   * @param imageId - Image ID
   * @returns True if deleted
   * @throws {ImageNotFoundError} If image not found
   */
  async deleteImage(imageId: string): Promise<boolean> {
    this.logger.info(`Deleting image: ${imageId}`);

    const deleted = await this.imageRepository.delete(imageId);

    if (!deleted) {
      throw new ImageNotFoundError(imageId);
    }

    this.logger.info(`Deleted image: ${imageId}`, { imageId });

    return true;
  }
}
