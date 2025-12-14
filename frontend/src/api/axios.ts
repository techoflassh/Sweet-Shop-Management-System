import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

// ============================================
// AXIOS INSTANCE
// ============================================

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// ============================================
// TOKEN STORAGE (Secure approach)
// ============================================

// Using localStorage for simplicity
// For production: Consider httpOnly cookies or memory + refresh token
const TOKEN_KEY = 'sweet_shop_token';

export const getStoredToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setStoredToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeStoredToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

// ============================================
// REQUEST INTERCEPTOR
// ============================================

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================

interface ApiErrorResponse {
  success: boolean;
  message: string;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    // Handle specific error status codes
    if (error.response) {
      const { status } = error.response;

      switch (status) {
        case 401:
          // Token expired or invalid - clear storage
          removeStoredToken();
          // Redirect to login if not already there
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          break;
        case 403:
          console.error('Access forbidden');
          break;
        case 500:
          console.error('Server error');
          break;
      }
    }

    // Extract error message from response
    const message = 
      error.response?.data?.message || 
      error.message || 
      'An unexpected error occurred';

    return Promise.reject(new Error(message));
  }
);

export default api;
