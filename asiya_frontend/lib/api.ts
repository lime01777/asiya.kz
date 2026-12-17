import axios from 'axios';
import { toast } from 'react-hot-toast';

// В браузере относительный путь '/api' проксируется Next.js (без проблем с CORS и куками).
// На сервере / в fallback используется прямой адрес Django.
export const API_BASE_URL = typeof window !== 'undefined'
  ? '/api'
  : (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor: автоматически прикрепляем JWT-токен из localStorage/Zustand
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('asiya_access_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: при получении 401 пробуем обновить токен через /auth/refresh/
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      typeof window !== 'undefined' &&
      !originalRequest?.url?.includes('/auth/')
    ) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('asiya_refresh_token');

      if (refreshToken) {
        try {
          const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
            refresh: refreshToken,
          });
          const newAccess = refreshRes.data?.access;

          if (newAccess) {
            localStorage.setItem('asiya_access_token', newAccess);
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          console.warn('Не удалось обновить JWT токен:', refreshError);
          localStorage.removeItem('asiya_access_token');
          localStorage.removeItem('asiya_refresh_token');
        }
      }
    }

    // Обработка ошибок сети и соединения в axios interceptor
    if (typeof window !== 'undefined') {
      const isNetworkError =
        !error.response ||
        error.code === 'ERR_NETWORK' ||
        error.code === 'ECONNABORTED' ||
        error.message === 'Network Error' ||
        (typeof navigator !== 'undefined' && !navigator.onLine);

      if (isNetworkError) {
        toast.error('Ошибка соединения. Проверьте интернет', {
          id: 'network-error-toast',
        });
      }
    }

    return Promise.reject(error);
  }
);

export default api;
