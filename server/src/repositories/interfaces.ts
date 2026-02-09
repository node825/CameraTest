/**
 * Repository interfaces for data access layer.
 *
 * Defines contracts for data repositories using the Repository pattern.
 */

import { User, FaceImage, ImageStatus } from '@face-recognition-qa/shared';

/**
 * User repository interface.
 *
 * Handles all user-related data operations.
 */
export interface IUserRepository {
  /**
   * Find user by ID.
   *
   * @param id - User ID
   * @returns User object or null if not found
   */
  findById(id: string): Promise<User | null>;

  /**
   * Find user by username.
   *
   * @param username - Username
   * @returns User object or null if not found
   */
  findByUsername(username: string): Promise<User | null>;

  /**
   * Get all users.
   *
   * @returns Array of all users
   */
  findAll(): Promise<User[]>;

  /**
   * Update user's last login timestamp.
   *
   * @param userId - User ID
   * @param timestamp - Login timestamp
   * @returns Updated user object
   */
  updateLastLogin(userId: string, timestamp: string): Promise<User>;
}

/**
 * Image repository interface.
 *
 * Handles all image-related data operations.
 */
export interface IImageRepository {
  /**
   * Find image by ID.
   *
   * @param id - Image ID
   * @returns Image object or null if not found
   */
  findById(id: string): Promise<FaceImage | null>;

  /**
   * Get all images.
   *
   * @returns Array of all images
   */
  findAll(): Promise<FaceImage[]>;

  /**
   * Get all images with waiting status.
   *
   * @returns Array of waiting images
   */
  findWaiting(): Promise<FaceImage[]>;

  /**
   * Get all images currently being processed.
   *
   * @returns Array of processing images
   */
  findProcessing(): Promise<FaceImage[]>;

  /**
   * Get images assigned to a specific user.
   *
   * @param userId - User ID
   * @returns Array of images assigned to the user
   */
  findByAssignedUser(userId: string): Promise<FaceImage[]>;

  /**
   * Get images by status.
   *
   * @param status - Image status
   * @returns Array of images with the specified status
   */
  findByStatus(status: ImageStatus): Promise<FaceImage[]>;

  /**
   * Update an image.
   *
   * @param id - Image ID
   * @param updates - Partial image data to update
   * @returns Updated image object
   */
  update(id: string, updates: Partial<FaceImage>): Promise<FaceImage>;

  /**
   * Create a new image.
   *
   * @param image - Image data
   * @returns Created image object
   */
  create(image: Omit<FaceImage, 'id' | 'createdAt'>): Promise<FaceImage>;

  /**
   * Delete an image.
   *
   * @param id - Image ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;
}
