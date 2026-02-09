/**
 * System controller.
 *
 * Handles HTTP requests for system-related endpoints.
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '@face-recognition-qa/shared';
import { config } from '../config';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * System controller.
 */
export class SystemController {
  /**
   * Health check endpoint.
   *
   * GET /api/health
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  health = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const response: ApiResponse = {
        success: true,
        data: {
          status: 'healthy',
          environment: config.node.env,
          timestamp: getCurrentTimestamp(),
        },
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Server information endpoint.
   *
   * GET /api/info
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  info = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const response: ApiResponse = {
        success: true,
        data: {
          name: 'Face Recognition QA System API',
          version: '1.0.0',
          environment: config.node.env,
          uptime: process.uptime(),
          timestamp: getCurrentTimestamp(),
        },
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
