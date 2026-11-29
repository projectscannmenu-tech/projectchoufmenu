import { apiRequest } from './apiClient';

const base = (establishmentId) => `/establishments/${establishmentId}/products`;

export const productsService = {
  async list(establishmentId, token) {
    return apiRequest(base(establishmentId), { method: 'GET', token });
  },

  async create(establishmentId, data, token) {
    return apiRequest(base(establishmentId), { method: 'POST', body: data, token });
  },

  async update(establishmentId, productId, data, token) {
    return apiRequest(`${base(establishmentId)}/${productId}`, { method: 'PATCH', body: data, token });
  },

  async setAvailability(establishmentId, productId, isAvailable, token) {
    return apiRequest(`${base(establishmentId)}/${productId}/availability`, {
      method: 'PATCH',
      body: { isAvailable },
      token,
    });
  },

  async remove(establishmentId, productId, token) {
    return apiRequest(`${base(establishmentId)}/${productId}`, { method: 'DELETE', token });
  },
};