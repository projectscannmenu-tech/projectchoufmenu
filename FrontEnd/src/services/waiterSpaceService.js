import { apiRequest } from './apiClient.js';

const base = '/waiter';

export const waiterSpaceService = {
  me: (token) => apiRequest(`${base}/me`, { token }),

  listOrders: (token) => apiRequest(`${base}/orders`, { token }),

  history: (token) => apiRequest(`${base}/orders/history`, { token }),

  listByTable: (tableId, token) =>
    apiRequest(`${base}/orders/tables/${tableId}`, { token }),

  getOrder: (orderId, token) => apiRequest(`${base}/orders/${orderId}`, { token }),

  accept: (orderId, token) =>
    apiRequest(`${base}/orders/${orderId}/accept`, { method: 'POST', token }),

  reject: (orderId, token) =>
    apiRequest(`${base}/orders/${orderId}/reject`, { method: 'POST', token }),

  updateStatus: (orderId, status, token) =>
    apiRequest(`${base}/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),

  // 'accept' / 'reject' → routes dédiées, sinon → PATCH status
  applyAction: (orderId, action, token) => {
    if (action === 'accept') return waiterSpaceService.accept(orderId, token);
    if (action === 'reject') return waiterSpaceService.reject(orderId, token);
    return waiterSpaceService.updateStatus(orderId, action, token);
  },
};