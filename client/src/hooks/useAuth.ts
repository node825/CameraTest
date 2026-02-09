import { useAuthStore } from '../stores/authStore';

/**
 * Custom hook for authentication operations.
 * Provides access to auth state and actions.
 *
 * @returns Authentication state and methods
 *
 * @example
 * ```tsx
 * const { user, login, logout, isAuthenticated } = useAuth();
 *
 * const handleLogin = async () => {
 *   await login(username, password);
 * };
 * ```
 */
export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    checkAuth,
    clearError,
  } = useAuthStore();

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    checkAuth,
    clearError,
  };
};

export default useAuth;
