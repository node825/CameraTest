/**
 * Authentication middleware.
 *
 * Validates JWT tokens and attaches user information to requests.
 */

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AuthenticatedRequest, IJwtPayload } from '../models/types';
import { UnauthorizedError, TokenExpiredError } from '../models/errors';
import { SafeUser } from '@face-recognition-qa/shared';

/**
 * Authentication middleware that validates JWT tokens.
 *
 * Extracts the token from the Authorization header, verifies it,
 * and attaches the user information to the request.
 *
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next function
 * @throws {UnauthorizedError} If no token is provided
 * @throws {TokenExpiredError} If token has expired
 */
export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    let decoded: IJwtPayload;
    try {
      decoded = jwt.verify(token, config.jwt.secret) as IJwtPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new TokenExpiredError();
      }
      throw new UnauthorizedError('Invalid token');
    }

    // Attach user info to request
    const user: SafeUser = {
      id: decoded.userId,
      username: decoded.username,
      displayName: decoded.username, // Will be populated from database in real implementation
      role: decoded.role,
      createdAt: '', // Will be populated from database
      lastLoginAt: null,
    };

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Authorization middleware that checks if user has required role.
 *
 * Must be used after authenticate() middleware.
 *
 * @param roles - Allowed roles
 * @returns Express middleware function
 */
export function authorize(...roles: Array<'user' | 'admin'>) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new UnauthorizedError(
          `Access denied. Required role: ${roles.join(' or ')}`
        )
      );
    }

    next();
  };
}

/**
 * Optional authentication middleware.
 *
 * Similar to authenticate() but doesn't throw an error if no token is provided.
 * Useful for routes that work differently for authenticated vs anonymous users.
 *
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next function
 */
export async function optionalAuthenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided - continue without user
      return next();
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, config.jwt.secret) as IJwtPayload;

      const user: SafeUser = {
        id: decoded.userId,
        username: decoded.username,
        displayName: decoded.username,
        role: decoded.role,
        createdAt: '',
        lastLoginAt: null,
      };

      req.user = user;
    } catch {
      // Invalid token - continue without user
    }

    next();
  } catch (error) {
    next(error);
  }
}
