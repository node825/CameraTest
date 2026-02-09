import React, { useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useImages } from '../hooks/useImages';
import { useStats } from '../hooks/useStats';
import { useSocketEvent } from '../hooks/useSocket';
import ImageViewer from '../components/images/ImageViewer';
import ImageActions from '../components/images/ImageActions';
import StatsPanel from '../components/stats/StatsPanel';
import QueueStatus from '../components/stats/QueueStatus';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

/**
 * Dashboard page component.
 * Main application interface for image processing.
 *
 * @component
 */
export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    currentImage,
    isLoading,
    error,
    processingStartTime,
    fetchNextImage,
    submitResult,
    skipImage,
    setCurrentImage,
    clearError,
  } = useImages();

  const {
    systemStats,
    userStats,
    queueStatus,
    fetchSystemStats,
    fetchUserStats,
    fetchQueueStatus,
    updateQueueStatus,
  } = useStats();

  // Fetch initial data
  useEffect(() => {
    fetchSystemStats();
    fetchQueueStatus();
    if (user) {
      fetchUserStats(user.id);
    }
  }, [user, fetchSystemStats, fetchUserStats, fetchQueueStatus]);

  // WebSocket event handlers
  useSocketEvent(
    'image:assigned',
    useCallback(
      (event) => {
        if (event.userId === user?.id) {
          setCurrentImage(event.image);
        }
      },
      [user?.id, setCurrentImage]
    )
  );

  useSocketEvent(
    'queue:updated',
    useCallback(
      (event) => {
        updateQueueStatus(event.queueStatus);
      },
      [updateQueueStatus]
    )
  );

  useSocketEvent(
    'stats:updated',
    useCallback(() => {
      fetchSystemStats();
      if (user) {
        fetchUserStats(user.id);
      }
    }, [user, fetchSystemStats, fetchUserStats])
  );

  // Action handlers
  const handleGetNext = async () => {
    await fetchNextImage();
  };

  const handleMatch = async () => {
    if (currentImage) {
      await submitResult(currentImage.id, 'matched');
    }
  };

  const handleNotMatch = async () => {
    if (currentImage) {
      await submitResult(currentImage.id, 'not_matched');
    }
  };

  const handleSkip = async () => {
    if (currentImage) {
      await skipImage(currentImage.id);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!currentImage || isLoading) return;

      switch (e.key.toLowerCase()) {
        case 'm':
          handleMatch();
          break;
        case 'n':
          handleNotMatch();
          break;
        case 's':
          handleSkip();
          break;
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [currentImage, isLoading]);

  if (!user) {
    return <Loading fullScreen message="Loading user data..." />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Face Recognition QA System
              </h1>
              <p className="text-sm text-gray-600">
                Logged in as:{' '}
                <span className="font-semibold">{user.displayName}</span> (
                {user.role})
              </p>
            </div>
            <Button variant="secondary" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <ErrorMessage
            message={error}
            title="Operation Failed"
            onClose={clearError}
            className="mb-4"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Image Processing */}
          <div className="lg:col-span-2 space-y-6">
            <ImageViewer
              image={currentImage}
              processingStartTime={processingStartTime}
            />
            <ImageActions
              image={currentImage}
              isLoading={isLoading}
              onMatch={handleMatch}
              onNotMatch={handleNotMatch}
              onSkip={handleSkip}
              onGetNext={handleGetNext}
            />
          </div>

          {/* Right Column - Statistics */}
          <div className="space-y-6">
            <QueueStatus queueStatus={queueStatus} />
            <StatsPanel systemStats={systemStats} userStats={userStats} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
