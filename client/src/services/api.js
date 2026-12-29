import axios from 'axios';

const TOKEN_STORAGE_KEY = 'findit_bearer_token';

/**
 * Shared Axios HTTP client configured for local Vite proxy (`/api` -> `:5000`).
 * Sends HTTP-only cookies automatically (`withCredentials: true`) while syncing
 * an optional Bearer token fallback for strict cookie environments.
 */
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15000,
});

export function setAuthTokenHeader(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    delete api.defaults.headers.common.Authorization;
  }
}

// Re-attach token from sessionStorage on soft page reloads if present.
const existingToken =
  typeof window !== 'undefined' ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;
if (existingToken) {
  api.defaults.headers.common.Authorization = `Bearer ${existingToken}`;
}

export default api;
