import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const esVerificacion = err.config?.url?.includes('/auth/me');
    if (err.response?.status === 401 && !esVerificacion) onUnauthorized?.();
    return Promise.reject(err);
  }
);

export default api;