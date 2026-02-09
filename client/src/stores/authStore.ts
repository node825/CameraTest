import { create } from 'zustand';
import type { User } from '@shared/types';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';

/**
 * Safe user type without password.
 */
type SafeUser = Omit<User, 'password'>;

/**
 * Authentication store state interface.
 */
interface AuthState {
  user: SafeUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

/**
 * Zustand store for authentication state management.
 * Manages user authentication, login/logout, and session persistence.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  /**
   * Authenticates a user with username and password.
   *
   * @param username - The user's username
   * @param password - The user's password
   */
  login: async (username: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(username, password);
      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      // Connect to WebSocket after successful login
      socketService.connect(response.token);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed';
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  /**
   * Logs out the current user and disconnects WebSocket.
   */
  logout: () => {
    authService.logout();
    socketService.disconnect();
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  /**
   * Checks if user is authenticated by verifying stored token.
   * Restores user session if valid token exists.
   */
  checkAuth: async () => {
    const token = authService.getToken();
    if (!token) {
      set({ isAuthenticated: false, user: null });
      return;
    }

    set({ isLoading: true });
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
        socketService.connect(token);
      } else {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  /**
   * Clears any authentication error messages.
   */
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
