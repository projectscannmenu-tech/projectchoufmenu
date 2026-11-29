import { apiRequest } from './apiClient';

const base = (establishmentId) => `/establishments/${establishmentId}/waiters`;

export const waitersService = {
  list: (establishmentId, token) =>
    apiRequest(base(establishmentId), { method: 'GET', token }),

  invite: (establishmentId, data, token) =>
    apiRequest(base(establishmentId), { method: 'POST', body: data, token }),

  update: (establishmentId, userId, data, token) =>
    apiRequest(`${base(establishmentId)}/${userId}`, { method: 'PATCH', body: data, token }),

  remove: (establishmentId, userId, token) =>
    apiRequest(`${base(establishmentId)}/${userId}`, { method: 'DELETE', token }),

  revokeInvitation: (establishmentId, invitationId, token) =>
    apiRequest(`${base(establishmentId)}/invitations/${invitationId}`, { method: 'DELETE', token }),

  // --- public (sans token) ---
  getInvitation: (inviteToken) =>
    apiRequest(`/invitations/${inviteToken}`, { method: 'GET' }),

  acceptInvitation: (inviteToken, password) =>
    apiRequest(`/invitations/${inviteToken}/accept`, { method: 'POST', body: { password } }),
};