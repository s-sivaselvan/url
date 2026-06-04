import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Crucial for cookies to be sent back and forth
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically add JWT from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to catch unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear localStorage auth state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // We can also redirect to login or trigger an auth event if needed
    }
    return Promise.reject(error);
  }
);

export default api;
