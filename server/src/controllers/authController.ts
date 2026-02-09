/**
 * Authentication controller.
 *
 * Handles HTTP requests for authentication endpoints.
 */

import { Response, NextFunction } from 'express';
import { ApiResponse, LoginResponse } from '@face-recognition-qa/shared';
import { AuthService } from '../services/authService';
import { AuthenticatedRequest } from '../models/types';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * Authentication controller.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Handle login request.
   *
   * POST /api/auth/login
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  login = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { username, password } = req.body;

      const loginData = await this.authService.login(username, password);

      const response: ApiResponse<LoginResponse> = {
        success: true,
        data: loginData,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handle get current user request.
   *
   * GET /api/auth/me
   *
   * @param req - Express request
   * @param res - Express response
   * @param next - Express next function
   */
  getCurrentUser = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // User is already attached by authentication middleware
      const response: ApiResponse = {
        success: true,
        data: req.user,
        timestamp: getCurrentTimestamp(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
