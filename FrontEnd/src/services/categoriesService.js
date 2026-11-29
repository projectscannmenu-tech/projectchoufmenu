import { apiRequest } from './apiClient';

const base = (establishmentId) => `/establishments/${establishmentId}/categories`;

export const categoriesService = {
  async list(establishmentId, token) {
    return apiRequest(base(establishmentId), { method: 'GET', token });
  },

  async create(establishmentId, data, token) {
    return apiRequest(base(establishmentId), { method: 'POST', body: data, token });
  },

  async update(establishmentId, categoryId, data, token) {
    return apiRequest(`${base(establishmentId)}/${categoryId}`, {
      method: 'PATCH',
      body: data,
      token,
    });
  },

  async remove(establishmentId, categoryId, token) {
    return apiRequest(`${base(establishmentId)}/${categoryId}`, { method: 'DELETE', token });
  },
};