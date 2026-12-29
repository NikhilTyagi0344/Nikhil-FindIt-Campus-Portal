import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';

// Minimal valid 1x1 PNG buffer for local Multer upload testing
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('Items CRUD, Image Upload, Search & Bookmarks API', () => {
  let studentToken = '';
  let adminToken = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();

    const stu = await request(app).post('/api/auth/register').send({
      name: 'Item Tester',
      email: 'item.tester@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026101',
    });
    studentToken = stu.body.token;

    await User.create({
      name: 'Admin Tester',
      email: 'admin.tester@campus.edu',
      password: 'AdminPassword@123',
      role: 'admin',
      studentId: 'ADMIN999',
    });
    const adm = await request(app).post('/api/auth/login').send({
      email: 'admin.tester@campus.edu',
      password: 'AdminPassword@123',
      portal: 'admin',
    });
    adminToken = adm.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('creates an item with PNG upload and rejects invalid text file uploads', async () => {
    const badUpload = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('title', 'Lost Smartwatch')
      .field('type', 'lost')
      .field('category', 'Accessories & Wearables')
      .field('colour', 'Black')
      .field('location', 'Sports Complex')
      .field('dateLostOrFound', '2026-12-20')
      .field('description', 'Lost black smartwatch near locker room bench.')
      .attach('images', Buffer.from('malicious text'), 'payload.txt');

    expect(badUpload.status).toBe(400);

    const goodUpload = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('title', 'Lost Galaxy Watch 6')
      .field('type', 'lost')
      .field('category', 'Accessories & Wearables')
      .field('colour', 'Silver')
      .field('brand', 'Samsung')
      .field('location', 'Sports Complex')
      .field('dateLostOrFound', '2026-12-20')
      .field('description', 'Silver smartwatch left on bench in indoor sports complex.')
      .attach('images', TINY_PNG_BUFFER, 'watch.png');

    expect(goodUpload.status).toBe(201);
    expect(goodUpload.body.item.images).toHaveLength(1);
    expect(goodUpload.body.item.images[0]).toMatch(/^\/uploads\/items\/items-.*\.png$/);
    expect(goodUpload.body.item.approvalStatus).toBe('pending');

    // Clean up test upload file from disk
    deleteUploadedFile(goodUpload.body.item.images[0]);
  });

  it('filters approved items by keyword, category, location, and supports bookmarks & return', async () => {
    const createRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Casio Scientific Calculator fx-991EX',
        type: 'found',
        category: 'Electronics',
        colour: 'Black',
        brand: 'Casio',
        location: 'Computer Science Lab',
        dateLostOrFound: '2026-12-22',
        description: 'Found black Casio scientific calculator next to workstation 7.',
      });

    expect(createRes.status).toBe(201);
    const itemId = createRes.body.item._id;
    expect(createRes.body.item.approvalStatus).toBe('approved');

    const searchRes = await request(app).get(
      '/api/items?q=Casio&category=Electronics&location=Computer%20Science%20Lab'
    );
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.items).toHaveLength(1);

    const bookmarkToggle = await request(app)
      .post(`/api/bookmarks/${itemId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(bookmarkToggle.status).toBe(201);
    expect(bookmarkToggle.body.bookmarked).toBe(true);

    const returnRes = await request(app)
      .patch(`/api/items/${itemId}/return`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(returnRes.status).toBe(200);
    expect(returnRes.body.item.status).toBe('returned');
  });
});
