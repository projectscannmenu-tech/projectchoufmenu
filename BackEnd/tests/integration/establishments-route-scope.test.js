import express from 'express';
import request from 'supertest';
import { jest } from '@jest/globals';

const waiter = {
  id: '64b000000000000000000002',
  role: 'Waiter',
  establishmentId: '64b000000000000000000001',
};
const authenticate = jest.fn((req, _res, next) => {
  req.user = waiter;
  next();
});

jest.unstable_mockModule('../../src/middlewares/authenticate.js', () => ({
  authenticate,
}));

const { establishmentRoutes } = await import('../../src/modules/establishments/establishments.routes.js');
const { authorize } = await import('../../src/middlewares/authorize.js');
const { UserRole } = await import('../../src/shared/constants/roles.js');

const app = express();
app.use('/establishments', establishmentRoutes);
app.use(
  '/establishments/:establishmentId/orders',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER, UserRole.WAITER),
  (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }),
);
app.use((error, _req, res, _next) => {
  res.status(error.statusCode ?? 500).json({ success: false, message: error.message });
});

describe('establishment route authorization scope', () => {
  test('allows a waiter to reach nested establishment order routes', async () => {
    const response = await request(app)
      .get(`/establishments/${waiter.establishmentId}/orders`);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ status: 'ok' });
  });

  test('keeps manager-only establishment listing protected', async () => {
    const response = await request(app).get('/establishments');

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('You are not allowed to perform this action');
  });
});
