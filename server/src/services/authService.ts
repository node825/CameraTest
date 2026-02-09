/**
 * Authentication service.
 *
 * Handles user authentication, login, and JWT token generation.
 */

import jwt from 'jsonwebtoken';
import { SafeUser, LoginResponse } from '@face-recognition-qa/shared';
import { IUserRepository } from '../repositories/interfaces';
import { ILogger } from '../models/types';
import { config } from '../config';
import { InvalidCredentialsError } from '../models/errors';
import { getCurrentTimestamp } from '../utils/helpers';

/**
 * Authentication service.
 */
export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly logger: ILogger
  ) {}

  /**
   * Authenticate user and generate JWT token.
   *
   * @param username - Username
   * @param password - Password
   * @returns Login response with token and user info
   * @throws {InvalidCredentialsError} If credentials are invalid
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    this.logger.info(`Login attempt for user: ${username}`);

    // Find user by username
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      this.logger.warn(`Login failed: User not found - ${username}`);
      throw new InvalidCredentialsError();
    }

    // Verify password (in production, use bcrypt)
    if (user.password !== password) {
      this.logger.warn(`Login failed: Invalid password - ${username}`);
      throw new InvalidCredentialsError();
    }

    // Update last login timestamp
    await this.userRepository.updateLastLogin(user.id, getCurrentTimestamp());

    // Generate JWT token
    const token = this.generateToken(user.id, user.username, user.role);

    // Create safe user object (without password)
    const safeUser: SafeUser = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };

    this.logger.info(`Login successful for user: ${username} (${user.role})`);

    return {
      token,
      user: safeUser,
    };
  }

  /**
   * Generate JWT token.
   *
   * @param userId - User ID
   * @param username - Username
   * @param role - User role
   * @returns JWT token
   */
  private generateToken(
    userId: string,
    username: string,
    role: 'user' | 'admin'
  ): string {
    const payload = {
      userId,
      username,
      role,
    };

    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
  }

  /**
   * Verify JWT token.
   *
   * @param token - JWT token
   * @returns Decoded token payload
   */
  verifyToken(token: string): jwt.JwtPayload {
    return jwt.verify(token, config.jwt.secret) as jwt.JwtPayload;
  }
}
