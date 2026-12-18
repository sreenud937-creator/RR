import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('railreserve_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const currentPath = window.location.pathname;
      const isCredentialCheck =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/change-password');

      if (!isCredentialCheck && currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('railreserve_token');
        localStorage.removeItem('railreserve_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
