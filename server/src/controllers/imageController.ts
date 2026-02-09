/**
 * Image controller.
 *
 * Handles HTTP requests for image-related endpoints.
 */

import { Response, NextFunction } from 'express';
import {
  ApiResponse,
  FaceImage,
  QueueStatus,
} from '@face-recognition-qa/shared';
import { QueueService } from '../services/queueService';
import { ImageService } from '../services/imageService';
import { AuthenticatedRequest } from '../models/types';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * Image controller.
 */
export class ImageController {
  constructor(
    private readonly queueService: QueueService,
    private readonly imageService: ImageService
  ) {}

  /**
   * Get next image from queue.
   *
   * GET /api/images/next
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getNextImage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.id;

      const image = await this.queueService.getNextImage(userId);

      const response: ApiResponse<FaceImage> = {
        success: true,
        data: image,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Submit processing result for an image.
   *
   * POST /api/images/:imageId/result
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  submitResult = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { imageId } = req.params;
      const { result } = req.body;
      const userId = req.user!.id;

      const updatedImage = await this.queueService.submitResult(
        imageId,
        userId,
        result
      );

      const response: ApiResponse<FaceImage> = {
        success: true,
        data: updatedImage,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Skip an image.
   *
   * POST /api/images/:imageId/skip
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  skipImage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { imageId } = req.params;
      const userId = req.user!.id;

      const updatedImage = await this.queueService.skipImage(imageId, userId);

      const response: ApiResponse<FaceImage> = {
        success: true,
        data: updatedImage,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all images.
   *
   * GET /api/images
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getAllImages = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const images = await this.imageService.getAllImages();

      const response: ApiResponse<FaceImage[]> = {
        success: true,
        data: images,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get image by ID.
   *
   * GET /api/images/:imageId
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getImageById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { imageId } = req.params;

      const image = await this.imageService.getImageById(imageId);

      const response: ApiResponse<FaceImage> = {
        success: true,
        data: image,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get queue status.
   *
   * GET /api/images/queue/status
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getQueueStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const queueStatus = await this.queueService.getQueueStatus();

      const response: ApiResponse<QueueStatus> = {
        success: true,
        data: queueStatus,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create a new image.
   *
   * POST /api/images
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  createImage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { fileName, imageUrl } = req.body;

      const image = await this.imageService.createImage(fileName, imageUrl);

      const response: ApiResponse<FaceImage> = {
        success: true,
        data: image,
        timestamp: getCurrentTimestamp(),
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete an image.
   *
   * DELETE /api/images/:imageId
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  deleteImage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { imageId } = req.params;

      await this.imageService.deleteImage(imageId);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Image deleted successfully' },
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
