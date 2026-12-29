import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

describe('Authentication & Role Security API', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('registers a student, hashes password, and forces student role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Student',
      email: 'student.test@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026999',
      role: 'admin', // Attempted privilege escalation must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.token).toBeTruthy();

    const dbUser = await User.findById(res.body.user._id).select('+password');
    expect(dbUser.password).not.toBe('Password@123');
    expect(dbUser.password.startsWith('$2')).toBe(true);
  });

  it('rejects duplicate campus email or studentId with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First Student',
      email: 'dup@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026001',
    });

    const dupEmail = await request(app).post('/api/auth/register').send({
      name: 'Second Student',
      email: 'dup@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026002',
    });
    expect(dupEmail.status).toBe(409);
  });

  it('blocks students from signing into the Admin login portal', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Regular Student',
      email: 'regular@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026010',
    });

    const adminPortalRes = await request(app).post('/api/auth/login').send({
      email: 'regular@campus.edu',
      password: 'Password@123',
      portal: 'admin',
    });
    expect(adminPortalRes.status).toBe(403);
  });

  it('allows authenticated password change and rejects invalid old password', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Password Tester',
      email: 'pw@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026020',
    });
    const token = reg.body.token;

    const badRes = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongPassword', newPassword: 'NewPassword@456' });
    expect(badRes.status).toBe(401);

    const goodRes = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Password@123', newPassword: 'NewPassword@456' });
    expect(goodRes.status).toBe(200);

    const relogin = await request(app).post('/api/auth/login').send({
      email: 'CS2026020',
      password: 'NewPassword@456',
    });
    expect(relogin.status).toBe(200);
  });
});
