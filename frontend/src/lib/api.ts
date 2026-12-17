import axios from 'axios';

// In browser, relative '/api' routes through Next.js proxy rewrite to avoid any CORS/cookie problems.
// Server-side / fallback uses direct Django URL.
export const API_BASE_URL = typeof window !== 'undefined'
  ? '/api'
  : (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8001/api');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor: attach X-Session-Key from localStorage if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const sessionKey = localStorage.getItem('asiya_cart_session_key');
    if (sessionKey) {
      config.headers['X-Session-Key'] = sessionKey;
    }
  }
  return config;
});

// Response interceptor: persist session_key from cart responses
api.interceptors.response.use((response) => {
  if (typeof window !== 'undefined' && response.data) {
    const sessionKey = response.data.session_key || response.data.cart?.session_key;
    if (sessionKey && typeof sessionKey === 'string') {
      localStorage.setItem('asiya_cart_session_key', sessionKey);
    }
  }
  return response;
});

export default api;
