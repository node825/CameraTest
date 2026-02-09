import React, { useEffect, useState } from 'react';
import type { FaceImage } from '@shared/types';
import Card from '../common/Card';
import { IMAGE_PROCESSING_TIMEOUT } from '@shared/types';

/**
 * ImageViewer component props.
 */
export interface ImageViewerProps {
  image: FaceImage | null;
  processingStartTime: number | null;
}

/**
 * Component for displaying the current image being processed.
 * Shows image metadata and countdown timer.
 *
 * @component
 * @example
 * ```tsx
 * <ImageViewer image={currentImage} processingStartTime={Date.now()} />
 * ```
 */
export const ImageViewer: React.FC<ImageViewerProps> = ({
  image,
  processingStartTime,
}) => {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    if (!processingStartTime) {
      setTimeRemaining(0);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - processingStartTime;
      const remaining = Math.max(0, IMAGE_PROCESSING_TIMEOUT - elapsed);
      setTimeRemaining(Math.floor(remaining / 1000));

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [processingStartTime]);

  if (!image) {
    return (
      <Card title="Current Image" className="h-full">
        <div className="flex items-center justify-center h-64 text-gray-500">
          <p>No image available. Click "Get Next Image" to start.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Current Image" className="h-full">
      <div className="space-y-4">
        <div className="relative">
          <img
            src={image.imageUrl}
            alt={`Face ${image.id}`}
            className="w-full h-auto max-h-96 object-contain rounded-lg border border-gray-300"
          />
          {timeRemaining > 0 && (
            <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white px-3 py-1 rounded-full">
              {timeRemaining}s
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold text-gray-700">Image ID:</span>
            <p className="text-gray-900">{image.id}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-700">File Name:</span>
            <p className="text-gray-900">{image.fileName}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Status:</span>
            <p className="text-gray-900 capitalize">
              {image.status.replace('_', ' ')}
            </p>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Created:</span>
            <p className="text-gray-900">
              {new Date(image.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {image.result && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Result:</span> {image.result}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ImageViewer;
