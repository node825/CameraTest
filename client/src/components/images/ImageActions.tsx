import React from 'react';
import type { FaceImage } from '@shared/types';
import Button from '../common/Button';

/**
 * ImageActions component props.
 */
export interface ImageActionsProps {
  image: FaceImage | null;
  isLoading: boolean;
  onMatch: () => void;
  onNotMatch: () => void;
  onSkip: () => void;
  onGetNext: () => void;
}

/**
 * Component providing action buttons for image processing.
 * Includes Match, Not Match, Skip, and Get Next Image buttons.
 *
 * @component
 * @example
 * ```tsx
 * <ImageActions
 *   image={currentImage}
 *   isLoading={isLoading}
 *   onMatch={handleMatch}
 *   onNotMatch={handleNotMatch}
 *   onSkip={handleSkip}
 *   onGetNext={handleGetNext}
 * />
 * ```
 */
export const ImageActions: React.FC<ImageActionsProps> = ({
  image,
  isLoading,
  onMatch,
  onNotMatch,
  onSkip,
  onGetNext,
}) => {
  return (
    <div className="space-y-4">
      {image ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="success"
              size="large"
              onClick={onMatch}
              isLoading={isLoading}
              fullWidth
            >
              Match
            </Button>
            <Button
              variant="danger"
              size="large"
              onClick={onNotMatch}
              isLoading={isLoading}
              fullWidth
            >
              Not Match
            </Button>
          </div>
          <Button
            variant="secondary"
            size="medium"
            onClick={onSkip}
            isLoading={isLoading}
            fullWidth
          >
            Skip
          </Button>
        </>
      ) : (
        <Button
          variant="primary"
          size="large"
          onClick={onGetNext}
          isLoading={isLoading}
          fullWidth
        >
          Get Next Image
        </Button>
      )}

      <div className="text-xs text-gray-500 text-center">
        <p>Keyboard shortcuts:</p>
        <p>M - Match | N - Not Match | S - Skip</p>
      </div>
    </div>
  );
};

export default ImageActions;
