import { apiRequest } from './apiClient.js';

export const publicPlansService = {
  list: () => apiRequest('/subscription-plans/public'),
};