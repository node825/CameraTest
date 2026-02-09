/**
 * Statistics controller.
 *
 * Handles HTTP requests for statistics endpoints.
 */

import { Response, NextFunction } from 'express';
import {
  ApiResponse,
  SystemStats,
  UserStats,
} from '@face-recognition-qa/shared';
import { StatsService } from '../services/statsService';
import { AuthenticatedRequest } from '../models/types';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * Statistics controller.
 */
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  /**
   * Get system statistics.
   *
   * GET /api/stats/system
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getSystemStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const stats = await this.statsService.getSystemStats();

      const response: ApiResponse<SystemStats> = {
        success: true,
        data: stats,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user statistics.
   *
   * GET /api/stats/user/:userId
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getUserStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId } = req.params;

      const stats = await this.statsService.getUserStats(userId);

      const response: ApiResponse<UserStats> = {
        success: true,
        data: stats,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get current user statistics.
   *
   * GET /api/stats/me
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getMyStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.id;

      const stats = await this.statsService.getUserStats(userId);

      const response: ApiResponse<UserStats> = {
        success: true,
        data: stats,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all user statistics.
   *
   * GET /api/stats/users
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getAllUserStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const stats = await this.statsService.getAllUserStats();

      const response: ApiResponse<UserStats[]> = {
        success: true,
        data: stats,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
