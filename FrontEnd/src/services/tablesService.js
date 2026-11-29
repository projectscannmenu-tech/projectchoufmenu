import { apiRequest } from './apiClient';

const base = (establishmentId) => `/establishments/${establishmentId}/tables`;

export const tablesService = {
  list: (establishmentId, token) =>
    apiRequest(base(establishmentId), { method: 'GET', token }),

  create: (establishmentId, data, token) =>
    apiRequest(base(establishmentId), { method: 'POST', body: data, token }),

  update: (establishmentId, tableId, data, token) =>
    apiRequest(`${base(establishmentId)}/${tableId}`, { method: 'PATCH', body: data, token }),

  remove: (establishmentId, tableId, token) =>
    apiRequest(`${base(establishmentId)}/${tableId}`, { method: 'DELETE', token }),

  generateQr: (establishmentId, tableId, token) =>
    apiRequest(`${base(establishmentId)}/${tableId}/qr`, { method: 'GET', token }),
};