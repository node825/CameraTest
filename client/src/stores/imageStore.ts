import { create } from 'zustand';
import type { FaceImage } from '@shared/types';
import { imageService } from '../services/imageService';

/**
 * Image store state interface.
 */
interface ImageState {
  currentImage: FaceImage | null;
  allImages: FaceImage[];
  isLoading: boolean;
  error: string | null;
  processingStartTime: number | null;

  fetchNextImage: () => Promise<void>;
  submitResult: (
    imageId: string,
    result: 'matched' | 'not_matched'
  ) => Promise<void>;
  skipImage: (imageId: string) => Promise<void>;
  fetchAllImages: () => Promise<void>;
  setCurrentImage: (image: FaceImage | null) => void;
  clearError: () => void;
  startProcessing: () => void;
  clearProcessing: () => void;
}

/**
 * Zustand store for image state management.
 * Manages current image, image processing operations, and image list.
 */
export const useImageStore = create<ImageState>((set, get) => ({
  currentImage: null,
  allImages: [],
  isLoading: false,
  error: null,
  processingStartTime: null,

  /**
   * Fetches the next available image from the queue.
   */
  fetchNextImage: async () => {
    set({ isLoading: true, error: null });
    try {
      const image = await imageService.getNextImage();
      set({
        currentImage: image,
        isLoading: false,
        processingStartTime: image ? Date.now() : null,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch image';
      set({
        currentImage: null,
        isLoading: false,
        error: errorMessage,
        processingStartTime: null,
      });
    }
  },

  /**
   * Submits a match result for the current image.
   *
   * @param imageId - The ID of the image
   * @param result - The match result ('matched' or 'not_matched')
   */
  submitResult: async (imageId: string, result: 'matched' | 'not_matched') => {
    set({ isLoading: true, error: null });
    try {
      await imageService.submitResult(imageId, result);
      set({
        currentImage: null,
        isLoading: false,
        processingStartTime: null,
      });

      // Automatically fetch next image
      await get().fetchNextImage();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to submit result';
      set({
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  /**
   * Skips the current image without providing a match result.
   *
   * @param imageId - The ID of the image to skip
   */
  skipImage: async (imageId: string) => {
    set({ isLoading: true, error: null });
    try {
      await imageService.skipImage(imageId);
      set({
        currentImage: null,
        isLoading: false,
        processingStartTime: null,
      });

      // Automatically fetch next image
      await get().fetchNextImage();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to skip image';
      set({
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  /**
   * Fetches all images in the system (admin only).
   */
  fetchAllImages: async () => {
    set({ isLoading: true, error: null });
    try {
      const images = await imageService.getAllImages();
      set({
        allImages: images,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch images';
      set({
        isLoading: false,
        error: errorMessage,
      });
    }
  },

  /**
   * Sets the current image manually (useful for WebSocket updates).
   *
   * @param image - The image to set as current
   */
  setCurrentImage: (image: FaceImage | null) => {
    set({
      currentImage: image,
      processingStartTime: image ? Date.now() : null,
    });
  },

  /**
   * Clears any error messages.
   */
  clearError: () => set({ error: null }),

  /**
   * Marks the start of image processing.
   */
  startProcessing: () => set({ processingStartTime: Date.now() }),

  /**
   * Clears processing state.
   */
  clearProcessing: () => set({ processingStartTime: null }),
}));

export default useImageStore;
