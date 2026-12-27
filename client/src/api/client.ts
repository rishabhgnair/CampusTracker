import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export const TOKEN_KEY = 'campustrack_token';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('campustrack:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function buildDownloadUrl(path: string): string {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const separator = path.includes('?') ? '&' : '?';
  return `${API_BASE}${path}${token ? `${separator}token=${encodeURIComponent(token)}` : ''}`;
}

export default api;
