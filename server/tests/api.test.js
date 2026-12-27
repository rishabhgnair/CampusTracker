import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

test('GET / returns CampusTrack API metadata', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.equal(res.body.name, 'CampusTrack – Smart Academic Planner API');
  assert.equal(res.body.version, '1.0.0');
});

test('GET /api/v1/health returns service health payload', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'CampusTrack API');
  assert.ok(res.body.database);
});

test('GET /api/v1/non-existent returns 404 JSON error', async () => {
  const res = await request(app).get('/api/v1/non-existent-route');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const endpoints = [
    '/api/v1/subjects',
    '/api/v1/assignments',
    '/api/v1/exams',
    '/api/v1/homework',
    '/api/v1/practicals',
    '/api/v1/attendance',
    '/api/v1/notes',
    '/api/v1/study-sessions',
    '/api/v1/reminders',
    '/api/v1/notifications',
    '/api/v1/announcements',
    '/api/v1/dashboard',
    '/api/v1/calendar',
    '/api/v1/analytics',
  ];

  for (const path of endpoints) {
    const res = await request(app).get(path);
    assert.equal(res.status, 401, `Expected 401 for ${path}, got ${res.status}`);
    assert.equal(res.body.success, false);
  }
});

test('POST /api/v1/auth/register validates input payload', async () => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'A', email: 'not-an-email', password: '123' });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.ok(Array.isArray(res.body.errors));
});

test('POST /api/v1/auth/login validates required fields', async () => {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'bad', password: '' });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});
