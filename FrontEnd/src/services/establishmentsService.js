import { apiRequest } from './apiClient';

export const establishmentsService = {
  async create(data, token) {
    return apiRequest('/establishments', { method: 'POST', body: data, token });
  },

  async getMyEstablishments(token) {
    return apiRequest('/establishments', { method: 'GET', token });
  },

  async update(id, data, token) {
    return apiRequest(`/establishments/${id}`, { method: 'PATCH', body: data, token });
  },

  async uploadImage(file, token) {
    const formData = new FormData();
    formData.append('image', file); // ⚠️ doit correspondre au nom dans ton middleware upload.js
    return apiRequest('/establishments/images', { method: 'POST', body: formData, token });
  },

  async remove(id, token) {
  return apiRequest(`/establishments/${id}`, { method: 'DELETE', token });
},
};