import { apiRequest } from './apiClient';

export const searchService = {
  async search(establishmentId, query, token) {
    return apiRequest(
      `/establishments/${establishmentId}/search?q=${encodeURIComponent(query)}`,
      { method: 'GET', token },
    );
  },
};