/**
 * User repository implementation.
 *
 * Handles user data persistence using JSON file storage.
 */

import fs from 'fs/promises';
import path from 'path';
import { User } from '@face-recognition-qa/shared';
import { IUserRepository } from './interfaces';
import { UserNotFoundError } from '../models/errors';

/**
 * JSON file structure for users data.
 */
interface UsersData {
  users: User[];
}

/**
 * User repository implementation.
 */
export class UserRepository implements IUserRepository {
  private readonly dataPath: string;

  /**
   * Creates a new UserRepository instance.
   *
   * @param dataPath - Path to users.json file
   */
  constructor(
    dataPath: string = path.join(process.cwd(), 'data', 'users.json')
  ) {
    this.dataPath = dataPath;
  }

  /**
   * Read users data from file.
   *
   * @returns Users data object
   */
  private async readData(): Promise<UsersData> {
    try {
      const data = await fs.readFile(this.dataPath, 'utf-8');
      return JSON.parse(data) as UsersData;
    } catch (error) {
      throw new Error(
        `Failed to read users data: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Write users data to file.
   *
   * @param data - Users data object
   */
  private async writeData(data: UsersData): Promise<void> {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      throw new Error(
        `Failed to write users data: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Find user by ID.
   *
   * @param id - User ID
   * @returns User object or null if not found
   */
  async findById(id: string): Promise<User | null> {
    const data = await this.readData();
    return data.users.find((user) => user.id === id) || null;
  }

  /**
   * Find user by username.
   *
   * @param username - Username
   * @returns User object or null if not found
   */
  async findByUsername(username: string): Promise<User | null> {
    const data = await this.readData();
    return data.users.find((user) => user.username === username) || null;
  }

  /**
   * Get all users.
   *
   * @returns Array of all users
   */
  async findAll(): Promise<User[]> {
    const data = await this.readData();
    return data.users;
  }

  /**
   * Update user's last login timestamp.
   *
   * @param userId - User ID
   * @param timestamp - Login timestamp
   * @returns Updated user object
   * @throws {UserNotFoundError} If user not found
   */
  async updateLastLogin(userId: string, timestamp: string): Promise<User> {
    const data = await this.readData();
    const userIndex = data.users.findIndex((user) => user.id === userId);

    if (userIndex === -1) {
      throw new UserNotFoundError(userId);
    }

    data.users[userIndex].lastLoginAt = timestamp;
    await this.writeData(data);

    return data.users[userIndex];
  }
}
