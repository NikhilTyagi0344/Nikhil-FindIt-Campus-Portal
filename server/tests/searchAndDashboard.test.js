import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Item from '../models/Item.js';

describe('Search Suggestions, Duplicate Detection, Bookmarks, Notifications & Dashboard', () => {
  let studentToken = '';
  let studentId = '';
  let adminId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Search Student',
      email: 'search@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026401',
    });
    studentToken = reg.body.token;
    studentId = reg.body.user._id;

    const adm = await User.create({
      name: 'Admin User',
      email: 'adm.search@campus.edu',
      password: 'AdminPassword@123',
      role: 'admin',
      studentId: 'ADMIN401',
    });
    adminId = adm._id;

    await Item.create([
      {
        title: 'Apple MacBook Charger 67W',
        type: 'found',
        category: 'Electronics',
        colour: 'White',
        brand: 'Apple',
        location: 'Central Library',
        dateLostOrFound: new Date(),
        description: 'Found white MacBook USB-C charger near reading desk.',
        approvalStatus: 'approved',
        status: 'active',
        reportedBy: adminId,
      },
      {
        title: 'Expired Old Umbrella',
        type: 'lost',
        category: 'Other',
        colour: 'Black',
        brand: 'Generic',
        location: 'Main Cafeteria',
        dateLostOrFound: new Date(Date.now() - 45 * 86400000),
        description: 'Expired black umbrella lost last month.',
        approvalStatus: 'approved',
        status: 'active',
        expiresAt: new Date(Date.now() - 86400000),
        reportedBy: adminId,
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('returns search suggestions, filters out expired listings, and detects duplicate drafts', async () => {
    const sugRes = await request(app).get('/api/items/suggestions?q=MacBook');
    expect(sugRes.status).toBe(200);
    expect(sugRes.body.suggestions.some((s) => s.label.includes('MacBook'))).toBe(true);

    const listRes = await request(app).get('/api/items');
    expect(listRes.status).toBe(200);
    expect(listRes.body.items.some((i) => i.title === 'Expired Old Umbrella')).toBe(false);

    const dupRes = await request(app)
      .post('/api/items/check-duplicates')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Apple MacBook Charger 67W',
        type: 'found',
        category: 'Electronics',
        colour: 'White',
        brand: 'Apple',
        location: 'Central Library',
        description: 'MacBook USB-C charger found in library',
      });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.duplicates.length).toBeGreaterThanOrEqual(1);
  });

  it('manages search history, saved searches, notifications, and student dashboard metrics', async () => {
    await request(app)
      .post('/api/users/search-history')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ query: 'MacBook Charger' });

    const saveRes = await request(app)
      .post('/api/users/saved-searches')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'Library Tech', filters: { q: 'MacBook', location: 'Central Library' } });
    expect(saveRes.status).toBe(201);
    const savedId = saveRes.body.savedSearches[0]._id;

    const prefsRes = await request(app)
      .get('/api/users/search-preferences')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(prefsRes.body.searchHistory).toContain('MacBook Charger');
    expect(prefsRes.body.savedSearches).toHaveLength(1);

    await request(app)
      .delete(`/api/users/saved-searches/${savedId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    // Notifications read & mark-all-read flow
    const notesBefore = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(notesBefore.body.unreadCount).toBe(1);

    await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${studentToken}`);

    const notesAfter = await request(app)
      .get('/api/notifications?filter=unread')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(notesAfter.body.unreadCount).toBe(0);

    // Dashboard & personal activity history
    const dashRes = await request(app)
      .get('/api/users/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.summary).toHaveProperty('totalReports');

    const actRes = await request(app)
      .get('/api/users/activity')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(actRes.status).toBe(200);
    expect(actRes.body.logs.length).toBeGreaterThanOrEqual(1);
    expect(actRes.body.logs.every((l) => String(l.actor) === String(studentId))).toBe(true);
  });
});
