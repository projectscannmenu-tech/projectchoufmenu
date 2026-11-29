import { ApiError, apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

export async function listAdminManagers() {
  const { data } = await apiRequest('/users/managers', { token: getAccessToken() });
  if (!Array.isArray(data)) {
    throw new ApiError('La réponse de l’API des gérants est invalide.');
  }
  return data;
}
