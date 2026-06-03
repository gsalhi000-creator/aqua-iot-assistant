const request = require('supertest');
const app = require('../server');

test('GET /api/anomalies retourne un objet', async () => {
  const res = await request(app).get('/api/anomalies');
  expect(res.statusCode).toBe(200);
  expect(typeof res.body).toBe('object');
});