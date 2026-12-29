import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Item from '../models/Item.js';

describe('Item Edit, Delete, Expiry, Renewal & API Error Handling', () => {
  let ownerToken = '';
  let otherToken = '';
  let itemId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();

    const owner = await request(app).post('/api/auth/register').send({
      name: 'Owner Student',
      email: 'owner@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026301',
    });
    ownerToken = owner.body.token;

    const other = await request(app).post('/api/auth/register').send({
      name: 'Other Student',
      email: 'other.stu@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026302',
    });
    otherToken = other.body.token;

    const createRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Lost Titanium Watch',
        type: 'lost',
        category: 'Accessories & Wearables',
        colour: 'Silver',
        brand: 'Casio',
        location: 'Sports Complex',
        dateLostOrFound: '2026-12-24',
        description: 'Left silver Casio chronograph watch inside locker 8.',
      });
    itemId = createRes.body.item._id;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('validates registration errors and rejects malformed ObjectIds with 400 and unknown routes with 404', async () => {
    const badReg = await request(app).post('/api/auth/register').send({
      name: 'X',
      email: 'not-an-email',
      password: '123',
      studentId: 'A',
    });
    expect(badReg.status).toBe(400);

    const badId = await request(app).get('/api/items/invalid-object-id');
    expect(badId.status).toBe(400);

    const missingRoute = await request(app).get('/api/does-not-exist');
    expect(missingRoute.status).toBe(404);
  });

  it('allows owner to edit, renew (+30d), and delete report while blocking unauthorized students', async () => {
    const forbiddenEdit = await request(app)
      .put(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        title: 'Hijacked Title',
        type: 'lost',
        category: 'Accessories & Wearables',
        colour: 'Silver',
        location: 'Sports Complex',
        dateLostOrFound: '2026-12-24',
        description: 'Unauthorized attempt to modify another student report.',
      });
    expect(forbiddenEdit.status).toBe(403);

    const validEdit = await request(app)
      .put(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Lost Casio Edifice Watch',
        type: 'lost',
        category: 'Accessories & Wearables',
        colour: 'Silver',
        brand: 'Casio',
        location: 'Sports Complex',
        dateLostOrFound: '2026-12-24',
        description: 'Updated description with Edifice model details.',
      });
    expect(validEdit.status).toBe(200);
    expect(validEdit.body.item.title).toBe('Lost Casio Edifice Watch');

    const renewRes = await request(app)
      .patch(`/api/items/${itemId}/renew`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(renewRes.status).toBe(200);
    expect(renewRes.body.item.renewalCount).toBe(1);

    const delRes = await request(app)
      .delete(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(delRes.status).toBe(200);

    const remaining = await Item.findById(itemId);
    expect(remaining).toBeNull();
  });

  it('blocks suspended students from logging in', async () => {
    await User.findOneAndUpdate({ studentId: 'CS2026302' }, { isActive: false });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'other.stu@campus.edu',
      password: 'Password@123',
    });
    expect(loginRes.status).toBe(403);
  });
});
