import api from './api';

export const itemService = {
  async getItems(params = {}) {
    const { data } = await api.get('/items', { params });
    return data;
  },
  async getPublicStats() {
    const { data } = await api.get('/items/stats');
    return data;
  },
  async getMyItems(params = {}) {
    const { data } = await api.get('/items/mine', { params });
    return data;
  },
  async getItemById(id) {
    const { data } = await api.get(`/items/${id}`);
    return data;
  },
  async createItem(formData) {
    const { data } = await api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateItem(id, formData) {
    const { data } = await api.put(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async markReturned(id) {
    const { data } = await api.patch(`/items/${id}/return`);
    return data;
  },
  async deleteItem(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};
