import api from './api';

export const claimService = {
  async createClaim(formData) {
    const { data } = await api.post('/claims', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getMyClaims() {
    const { data } = await api.get('/claims/mine');
    return data;
  },
  async withdrawClaim(id) {
    const { data } = await api.patch(`/claims/${id}/withdraw`);
    return data;
  },
  async getClaimById(id) {
    const { data } = await api.get(`/claims/${id}`);
    return data;
  },
  async getReceipt(id) {
    const { data } = await api.get(`/claims/${id}/receipt`);
    return data;
  },
};

export const bookmarkService = {
  async getMyBookmarks() {
    const { data } = await api.get('/bookmarks');
    return data;
  },
  async toggleBookmark(itemId) {
    const { data } = await api.post(`/bookmarks/${itemId}`);
    return data;
  },
  async removeBookmark(itemId) {
    const { data } = await api.delete(`/bookmarks/${itemId}`);
    return data;
  },
};

export const notificationService = {
  async getNotifications(filter = 'all') {
    const { data } = await api.get('/notifications', { params: { filter } });
    return data;
  },
  async markAsRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  async markAllAsRead() {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
  async deleteNotification(id) {
    const { data } = await api.delete(`/notifications/${id}`);
    return data;
  },
};

export const userService = {
  async getDashboard() {
    const { data } = await api.get('/users/dashboard');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
  async uploadAvatar(formData) {
    const { data } = await api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async removeAvatar() {
    const { data } = await api.delete('/users/avatar');
    return data;
  },
  async getActivity(params = {}) {
    const { data } = await api.get('/users/activity', { params });
    return data;
  },
  async getSearchPreferences() {
    const { data } = await api.get('/users/search-preferences');
    return data;
  },
  async recordSearchHistory(query) {
    const { data } = await api.post('/users/search-history', { query });
    return data;
  },
  async clearSearchHistory() {
    const { data } = await api.delete('/users/search-history');
    return data;
  },
  async saveSearch(payload) {
    const { data } = await api.post('/users/saved-searches', payload);
    return data;
  },
  async deleteSavedSearch(searchId) {
    const { data } = await api.delete(`/users/saved-searches/${searchId}`);
    return data;
  },
};

export const feedbackService = {
  async submit(payload) {
    const { data } = await api.post('/feedback', payload);
    return data;
  },
  async getMine() {
    const { data } = await api.get('/feedback/mine');
    return data;
  },
  async getStories() {
    const { data } = await api.get('/feedback/stories');
    return data;
  },
};

export const adminService = {
  async getAnalytics() {
    const { data } = await api.get('/admin/analytics');
    return data;
  },
  async getItems(params = {}) {
    const { data } = await api.get('/admin/items', { params });
    return data;
  },
  async reviewItem(id, payload) {
    const { data } = await api.patch(`/admin/items/${id}/review`, payload);
    return data;
  },
  async removeItem(id, reason) {
    const { data } = await api.delete(`/admin/items/${id}`, { data: { reason } });
    return data;
  },
  async getClaims(params = {}) {
    const { data } = await api.get('/admin/claims', { params });
    return data;
  },
  async reviewClaim(id, payload) {
    const { data } = await api.patch(`/admin/claims/${id}/review`, payload);
    return data;
  },
  async getStudents(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async toggleUserStatus(id) {
    const { data } = await api.patch(`/admin/users/${id}/status`);
    return data;
  },
  async getLogs(params = {}) {
    const { data } = await api.get('/admin/logs', { params });
    return data;
  },
  async downloadCsv(type = 'items') {
    const response = await api.get('/admin/export', {
      params: { type },
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `findit-${type}-export.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  async getFeedback(params = {}) {
    const { data } = await api.get('/admin/feedback', { params });
    return data;
  },
  async reviewFeedback(id, payload) {
    const { data } = await api.patch(`/admin/feedback/${id}`, payload);
    return data;
  },
  async getFlags(params = {}) {
    const { data } = await api.get('/admin/flags', { params });
    return data;
  },
  async resolveFlag(id, payload) {
    const { data } = await api.patch(`/admin/flags/${id}`, payload);
    return data;
  },
  async auditUploads() {
    const { data } = await api.get('/admin/uploads/audit');
    return data;
  },
  async cleanupUploads() {
    const { data } = await api.post('/admin/uploads/cleanup');
    return data;
  },
};
