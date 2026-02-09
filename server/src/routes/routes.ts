/**
 * API routes configuration.
 *
 * Defines all HTTP endpoints and connects them to controllers.
 */

import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { ImageController } from '../controllers/imageController';
import { StatsController } from '../controllers/statsController';
import { SystemController } from '../controllers/systemController';
import { authenticate, authorize } from '../middleware/auth';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../middleware/validateRequest';
import {
  loginSchema,
  submitResultSchema,
  imageIdParamSchema,
  userIdParamSchema,
  createImageSchema,
  statusQuerySchema,
} from '../validators/schemas';

/**
 * Creates and configures the API router.
 *
 * @param authController - Authentication controller instance
 * @param imageController - Image controller instance
 * @param statsController - Statistics controller instance
 * @param systemController - System controller instance
 * @returns Configured Express router
 */
export function createRouter(
  authController: AuthController,
  imageController: ImageController,
  statsController: StatsController,
  systemController: SystemController
): Router {
  const router = Router();

  // ========================================
  // System Routes (Public)
  // ========================================

  /**
   * Health check endpoint.
   * GET /api/health
   */
  router.get('/health', systemController.health);

  /**
   * Server information endpoint.
   * GET /api/info
   */
  router.get('/info', systemController.info);

  // ========================================
  // Authentication Routes (Public)
  // ========================================

  /**
   * User login endpoint.
   * POST /api/auth/login
   * Body: { username, password }
   */
  router.post('/auth/login', validateBody(loginSchema), authController.login);

  /**
   * Get current user information.
   * GET /api/auth/me
   * Requires: Authentication
   */
  router.get('/auth/me', authenticate, authController.getCurrentUser);

  // ========================================
  // Image Routes (Protected)
  // ========================================

  /**
   * Get next image from queue.
   * GET /api/images/next
   * Requires: Authentication
   */
  router.get('/images/next', authenticate, imageController.getNextImage);

  /**
   * Get queue status.
   * GET /api/images/queue/status
   * Requires: Authentication
   */
  router.get(
    '/images/queue/status',
    authenticate,
    imageController.getQueueStatus
  );

  /**
   * Get all images.
   * GET /api/images
   * Requires: Authentication
   */
  router.get('/images', authenticate, imageController.getAllImages);

  /**
   * Get image by ID.
   * GET /api/images/:imageId
   * Requires: Authentication
   */
  router.get(
    '/images/:imageId',
    authenticate,
    validateParams(imageIdParamSchema),
    imageController.getImageById
  );

  /**
   * Submit processing result for an image.
   * POST /api/images/:imageId/result
   * Body: { result: 'matched' | 'not_matched' }
   * Requires: Authentication
   */
  router.post(
    '/images/:imageId/result',
    authenticate,
    validateParams(imageIdParamSchema),
    validateBody(submitResultSchema),
    imageController.submitResult
  );

  /**
   * Skip an image.
   * POST /api/images/:imageId/skip
   * Requires: Authentication
   */
  router.post(
    '/images/:imageId/skip',
    authenticate,
    validateParams(imageIdParamSchema),
    imageController.skipImage
  );

  /**
   * Create a new image (Admin only).
   * POST /api/images
   * Body: { fileName, imageUrl }
   * Requires: Authentication + Admin role
   */
  router.post(
    '/images',
    authenticate,
    authorize('admin'),
    validateBody(createImageSchema),
    imageController.createImage
  );

  /**
   * Delete an image (Admin only).
   * DELETE /api/images/:imageId
   * Requires: Authentication + Admin role
   */
  router.delete(
    '/images/:imageId',
    authenticate,
    authorize('admin'),
    validateParams(imageIdParamSchema),
    imageController.deleteImage
  );

  // ========================================
  // Statistics Routes (Protected)
  // ========================================

  /**
   * Get system statistics.
   * GET /api/stats/system
   * Requires: Authentication
   */
  router.get('/stats/system', authenticate, statsController.getSystemStats);

  /**
   * Get current user statistics.
   * GET /api/stats/me
   * Requires: Authentication
   */
  router.get('/stats/me', authenticate, statsController.getMyStats);

  /**
   * Get all user statistics (Admin only).
   * GET /api/stats/users
   * Requires: Authentication + Admin role
   */
  router.get(
    '/stats/users',
    authenticate,
    authorize('admin'),
    statsController.getAllUserStats
  );

  /**
   * Get specific user statistics (Admin only).
   * GET /api/stats/user/:userId
   * Requires: Authentication + Admin role
   */
  router.get(
    '/stats/user/:userId',
    authenticate,
    authorize('admin'),
    validateParams(userIdParamSchema),
    statsController.getUserStats
  );

  return router;
}
