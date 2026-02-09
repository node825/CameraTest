/**
 * Image repository implementation.
 *
 * Handles image data persistence using JSON file storage.
 */

import fs from 'fs/promises';
import path from 'path';
import { FaceImage, ImageStatus } from '@face-recognition-qa/shared';
import { IImageRepository } from './interfaces';
import { ImageNotFoundError } from '../models/errors';
import { generateId, getCurrentTimestamp } from '../utils/helpers';

/**
 * JSON file structure for images data.
 */
interface ImagesData {
  images: FaceImage[];
}

/**
 * Image repository implementation.
 */
export class ImageRepository implements IImageRepository {
  private readonly dataPath: string;

  /**
   * Creates a new ImageRepository instance.
   *
   * @param dataPath - Path to images.json file
   */
  constructor(
    dataPath: string = path.join(process.cwd(), 'data', 'images.json')
  ) {
    this.dataPath = dataPath;
  }

  /**
   * Read images data from file.
   *
   * @returns Images data object
   */
  private async readData(): Promise<ImagesData> {
    try {
      const data = await fs.readFile(this.dataPath, 'utf-8');
      return JSON.parse(data) as ImagesData;
    } catch (error) {
      throw new Error(
        `Failed to read images data: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Write images data to file.
   *
   * @param data - Images data object
   */
  private async writeData(data: ImagesData): Promise<void> {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      throw new Error(
        `Failed to write images data: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Find image by ID.
   *
   * @param id - Image ID
   * @returns Image object or null if not found
   */
  async findById(id: string): Promise<FaceImage | null> {
    const data = await this.readData();
    return data.images.find((image) => image.id === id) || null;
  }

  /**
   * Get all images.
   *
   * @returns Array of all images
   */
  async findAll(): Promise<FaceImage[]> {
    const data = await this.readData();
    return data.images;
  }

  /**
   * Get all images with waiting status.
   *
   * @returns Array of waiting images
   */
  async findWaiting(): Promise<FaceImage[]> {
    const data = await this.readData();
    return data.images.filter((image) => image.status === ImageStatus.WAITING);
  }

  /**
   * Get all images currently being processed.
   *
   * @returns Array of processing images
   */
  async findProcessing(): Promise<FaceImage[]> {
    const data = await this.readData();
    return data.images.filter(
      (image) => image.status === ImageStatus.PROCESSING
    );
  }

  /**
   * Get images assigned to a specific user.
   *
   * @param userId - User ID
   * @returns Array of images assigned to the user
   */
  async findByAssignedUser(userId: string): Promise<FaceImage[]> {
    const data = await this.readData();
    return data.images.filter((image) => image.assignedTo === userId);
  }

  /**
   * Get images by status.
   *
   * @param status - Image status
   * @returns Array of images with the specified status
   */
  async findByStatus(status: ImageStatus): Promise<FaceImage[]> {
    const data = await this.readData();
    return data.images.filter((image) => image.status === status);
  }

  /**
   * Update an image.
   *
   * @param id - Image ID
   * @param updates - Partial image data to update
   * @returns Updated image object
   * @throws {ImageNotFoundError} If image not found
   */
  async update(id: string, updates: Partial<FaceImage>): Promise<FaceImage> {
    const data = await this.readData();
    const imageIndex = data.images.findIndex((image) => image.id === id);

    if (imageIndex === -1) {
      throw new ImageNotFoundError(id);
    }

    data.images[imageIndex] = {
      ...data.images[imageIndex],
      ...updates,
    };

    await this.writeData(data);

    return data.images[imageIndex];
  }

  /**
   * Create a new image.
   *
   * @param image - Image data without id and createdAt
   * @returns Created image object
   */
  async create(image: Omit<FaceImage, 'id' | 'createdAt'>): Promise<FaceImage> {
    const data = await this.readData();

    const newImage: FaceImage = {
      ...image,
      id: generateId(),
      createdAt: getCurrentTimestamp(),
    };

    data.images.push(newImage);
    await this.writeData(data);

    return newImage;
  }

  /**
   * Delete an image.
   *
   * @param id - Image ID
   * @returns True if deleted, false if not found
   */
  async delete(id: string): Promise<boolean> {
    const data = await this.readData();
    const imageIndex = data.images.findIndex((image) => image.id === id);

    if (imageIndex === -1) {
      return false;
    }

    data.images.splice(imageIndex, 1);
    await this.writeData(data);

    return true;
  }
}
