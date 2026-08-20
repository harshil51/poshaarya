const request = require('supertest');
const app = require('../../src/app');

describe('Poshaarya API Health & Routing Tests', () => {
  it('should return 200 OK with running status on GET /health', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('message', 'Poshaarya API is running');
  });

  it('should return 404 for non-existent API routes when accepting JSON', async () => {
    const response = await request(app)
      .get('/api/v1/non-existent-route')
      .set('Accept', 'application/json');
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });
});
