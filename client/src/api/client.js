import axios from 'axios';

/**
 * Resolve the API base URL from VITE_API_URL.
 * Accepts any of these and always ends in "/api":
 *   https://kml-sever.onrender.com
 *   https://kml-sever.onrender.com/
 *   https://kml-sever.onrender.com/api
 * Falls back to "/api" (the Vite dev proxy) when unset.
 */
const normalizeApiBase = (raw) => {
  const value = (raw || '').trim().replace(/\/+$/, '');
  if (!value) return '/api';
  return /\/api$/i.test(value) ? value : `${value}/api`;
};

const API_BASE_URL = normalizeApiBase(import.meta.env.VITE_API_URL);

// Origin of the backend ("" when same-origin), used to resolve "/uploads/..." paths
// returned by local-disk uploads so images load when the frontend is on another domain.
const API_ORIGIN = /^https?:\/\//i.test(API_BASE_URL) ? new URL(API_BASE_URL).origin : '';

const absolutizeUploads = (data) => {
  if (!API_ORIGIN || data == null) return data;
  if (typeof data === 'string') {
    return data.startsWith('/uploads/') ? `${API_ORIGIN}${data}` : data;
  }
  if (Array.isArray(data)) return data.map(absolutizeUploads);
  if (typeof data === 'object') {
    for (const key of Object.keys(data)) data[key] = absolutizeUploads(data[key]);
  }
  return data;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('kriva_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((response) => {
  response.data = absolutizeUploads(response.data);
  return response;
});

export default api;
