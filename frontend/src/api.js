import axios from 'axios';

// The JWT is kept in localStorage so the user stays logged in after a page reload.
// It is sent on every request in the "Authorization: Bearer <token>" header.
const KEY = 'hms_token';
export const getToken = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch { /* storage blocked: user will need to log in again after reload */ }
};

let onAuthFail = null;
export const setAuthFailHandler = (fn) => { onAuthFail = fn; };

// In production the frontend and backend are separate sites: set VITE_API_URL to the backend address.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const api = axios.create({ baseURL: `${API_BASE}/api` });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says the token is invalid or expired, log the user out.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLogin = error.config?.url?.startsWith('/auth/login');
    if (error.response?.status === 401 && !isLogin) {
      setToken(null);
      onAuthFail?.();
    }
    return Promise.reject(error);
  }
);

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export default api;
