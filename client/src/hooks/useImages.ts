import { useImageStore } from '../stores/imageStore';

/**
 * Custom hook for image operations.
 * Provides access to image state and processing actions.
 *
 * @returns Image state and methods
 *
 * @example
 * ```tsx
 * const { currentImage, fetchNextImage, submitResult } = useImages();
 *
 * useEffect(() => {
 *   fetchNextImage();
 * }, []);
 *
 * const handleMatch = () => {
 *   if (currentImage) {
 *     submitResult(currentImage.id, 'matched');
 *   }
 * };
 * ```
 */
export const useImages = () => {
  const {
    currentImage,
    allImages,
    isLoading,
    error,
    processingStartTime,
    fetchNextImage,
    submitResult,
    skipImage,
    fetchAllImages,
    setCurrentImage,
    clearError,
    startProcessing,
    clearProcessing,
  } = useImageStore();

  return {
    currentImage,
    allImages,
    isLoading,
    error,
    processingStartTime,
    fetchNextImage,
    submitResult,
    skipImage,
    fetchAllImages,
    setCurrentImage,
    clearError,
    startProcessing,
    clearProcessing,
  };
};

export default useImages;
