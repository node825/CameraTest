import api from './api';
import type {
  FaceImage,
  ApiResponse,
  SubmitResultRequest,
  QueueStatus,
  CreateImageRequest,
} from '@shared/types';

/**
 * Image service for managing image processing operations.
 */
class ImageService {
  /**
   * Retrieves the next available image from the queue.
   *
   * @returns Promise resolving to the next image or null if queue is empty
   */
  async getNextImage(): Promise<FaceImage | null> {
    const response = await api.get<ApiResponse<FaceImage>>('/images/next');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return null;
  }

  /**
   * Submits a match result for an image.
   *
   * @param imageId - The ID of the image being processed
   * @param result - The match result ('matched' or 'not_matched')
   * @returns Promise resolving to the updated image
   */
  async submitResult(
    imageId: string,
    result: 'matched' | 'not_matched'
  ): Promise<FaceImage> {
    const response = await api.post<ApiResponse<FaceImage>>(
      `/images/${imageId}/result`,
      { result } as SubmitResultRequest
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    throw new Error('Failed to submit result');
  }

  /**
   * Skips an image without providing a match result.
   *
   * @param imageId - The ID of the image to skip
   * @returns Promise resolving to the updated image
   */
  async skipImage(imageId: string): Promise<FaceImage> {
    const response = await api.post<ApiResponse<FaceImage>>(
      `/images/${imageId}/skip`
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    throw new Error('Failed to skip image');
  }

  /**
   * Retrieves all images in the system.
   *
   * @returns Promise resolving to array of all images
   */
  async getAllImages(): Promise<FaceImage[]> {
    const response = await api.get<ApiResponse<FaceImage[]>>('/images');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return [];
  }

  /**
   * Retrieves a specific image by ID.
   *
   * @param imageId - The ID of the image to retrieve
   * @returns Promise resolving to the image or null if not found
   */
  async getImageById(imageId: string): Promise<FaceImage | null> {
    const response = await api.get<ApiResponse<FaceImage>>(
      `/images/${imageId}`
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return null;
  }

  /**
   * Retrieves the current queue status.
   *
   * @returns Promise resolving to queue status information
   */
  async getQueueStatus(): Promise<QueueStatus> {
    const response = await api.get<ApiResponse<QueueStatus>>(
      '/images/queue/status'
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error('Failed to get queue status');
  }

  /**
   * Creates a new image in the system (admin only).
   *
   * @param imageData - The image data to create
   * @returns Promise resolving to the created image
   */
  async createImage(imageData: CreateImageRequest): Promise<FaceImage> {
    const response = await api.post<ApiResponse<FaceImage>>(
      '/images',
      imageData
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error('Failed to create image');
  }

  /**
   * Deletes an image from the system (admin only).
   *
   * @param imageId - The ID of the image to delete
   * @returns Promise resolving when deletion is complete
   */
  async deleteImage(imageId: string): Promise<void> {
    await api.delete(`/images/${imageId}`);
  }
}

export const imageService = new ImageService();
export default imageService;
