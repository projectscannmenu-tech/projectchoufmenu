import request from 'supertest';
import { app } from '../../src/app.js';

describe('API application', () => {
  test('reports API health using the standard response envelope', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'API is ready',
      data: { status: 'ok' },
    });
  });

  test('validates manager registration input before database access', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation error');
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  test('protects the current-user endpoint with bearer authentication', async () => {
    const response = await request(app).get('/api/v1/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Authentication required');
  });

  test('returns a client error for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Malformed JSON request body');
  });

  test('uses the standard envelope for unknown routes', async () => {
    const response = await request(app).get('/api/v1/not-a-route');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/Route not found/);
  });

  test('marks documented but unimplemented routes explicitly', async () => {
    const response = await request(app)
      .get('/api/v1/public/establishments/sample-cafe/tables/64b000000000000000000002/menu');

    expect(response.status).toBe(501);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/not implemented yet/);
  });
});

