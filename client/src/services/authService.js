import api, { setAuthTokenHeader } from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) setAuthTokenHeader(data.token);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data.token) setAuthTokenHeader(data.token);
    return data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setAuthTokenHeader(null);
    }
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.put('/auth/change-password', payload);
    if (data.token) setAuthTokenHeader(data.token);
    return data;
  },
};
