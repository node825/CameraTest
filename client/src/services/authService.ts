import api from './api';
import type {
  LoginRequest,
  LoginResponse,
  ApiResponse,
  User,
} from '@shared/types';

/**
 * Safe user type without password.
 */
type SafeUser = Omit<User, 'password'>;

/**
 * Authentication service for user login and session management.
 */
class AuthService {
  /**
   * Authenticates a user with username and password.
   *
   * @param username - The user's username
   * @param password - The user's password
   * @returns Promise resolving to login response with token and user data
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
      username,
      password,
    } as LoginRequest);

    if (response.data.success && response.data.data) {
      const { token, user } = response.data.data;
      this.setToken(token);
      this.setUser(user);
      return response.data.data;
    }

    throw new Error('Login failed');
  }

  /**
   * Logs out the current user by clearing local storage.
   */
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  /**
   * Retrieves the current authenticated user.
   *
   * @returns Promise resolving to the current user or null if not authenticated
   */
  async getCurrentUser(): Promise<SafeUser | null> {
    try {
      const response = await api.get<ApiResponse<SafeUser>>('/auth/me');
      if (response.data.success && response.data.data) {
        this.setUser(response.data.data);
        return response.data.data;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Stores the authentication token in local storage.
   *
   * @param token - JWT authentication token
   */
  setToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  /**
   * Retrieves the authentication token from local storage.
   *
   * @returns The authentication token or null if not found
   */
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  /**
   * Stores user data in local storage.
   *
   * @param user - User object to store
   */
  setUser(user: SafeUser): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Retrieves user data from local storage.
   *
   * @returns The user object or null if not found
   */
  getUser(): SafeUser | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr) as SafeUser;
    } catch {
      return null;
    }
  }

  /**
   * Checks if a user is currently authenticated.
   *
   * @returns True if user is authenticated, false otherwise
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const authService = new AuthService();
export default authService;
