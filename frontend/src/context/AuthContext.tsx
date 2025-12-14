import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { authApi, getStoredToken, setStoredToken, removeStoredToken } from '../api';
import type {
  User,
  AuthContextType,
  AuthState,
  LoginCredentials,
  RegisterCredentials,
} from '../types';

// ============================================
// CONTEXT
// ============================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============================================
// PROVIDER
// ============================================

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: getStoredToken(),
    isAuthenticated: false,
    isLoading: true,
  });

  // Check token and fetch user on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = getStoredToken();

      if (!token) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      try {
        const response = await authApi.getMe();
        setState({
          user: response.data.user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        // Token invalid - clear storage
        removeStoredToken();
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    initAuth();
  }, []);

  // Login
  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await authApi.login(credentials);

    setStoredToken(response.data.token);
    setState({
      user: response.data.user,
      token: response.data.token,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  // Register
  const register = useCallback(async (credentials: RegisterCredentials) => {
    const response = await authApi.register(credentials);

    setStoredToken(response.data.token);
    setState({
      user: response.data.user,
      token: response.data.token,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  // Logout
  const logout = useCallback(() => {
    removeStoredToken();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  // Check if admin
  const isAdmin = state.user?.role === 'ADMIN';

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ============================================
// HOOK
// ============================================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
