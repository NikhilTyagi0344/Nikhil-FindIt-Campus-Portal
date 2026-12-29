import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Item from '../models/Item.js';
import { UPLOADS_ROOT } from '../middleware/uploadMiddleware.js';

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('Claims Timeline & Receipts, Flags, Feedback, Avatar & Orphaned Upload Cleanup', () => {
  let studentToken = '';
  let adminToken = '';
  let foundItemId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();

    const s = await request(app).post('/api/auth/register').send({
      name: 'Feature Student',
      email: 'feature@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026501',
    });
    studentToken = s.body.token;

    const adm = await User.create({
      name: 'Mod Admin',
      email: 'mod.admin@campus.edu',
      password: 'AdminPassword@123',
      role: 'admin',
      studentId: 'ADMIN501',
    });

    const loginAdm = await request(app).post('/api/auth/login').send({
      email: 'mod.admin@campus.edu',
      password: 'AdminPassword@123',
      portal: 'admin',
    });
    adminToken = loginAdm.body.token;

    const item = await Item.create({
      title: 'Found Blue Leather Keychain',
      type: 'found',
      category: 'Keys & Wallets',
      colour: 'Blue',
      brand: 'Fossil',
      location: 'Hostel Quadrangle',
      dateLostOrFound: new Date(),
      description: 'Found blue keychain with two brass keys near Hostel Block B.',
      approvalStatus: 'approved',
      status: 'active',
      reportedBy: adm._id,
    });
    foundItemId = String(item._id);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('builds claim verification timeline and issues official receipt after admin approval', async () => {
    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        itemId: foundItemId,
        ownershipProof: 'Brass tag engraved with Hostel Room 204 and tiny scratch on ring.',
      });
    expect(claimRes.status).toBe(201);
    expect(claimRes.body.claim.timeline).toHaveLength(1);
    const claimId = claimRes.body.claim._id;

    // Unapproved claims cannot generate handover receipts
    const earlyReceipt = await request(app)
      .get(`/api/claims/${claimId}/receipt`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(earlyReceipt.status).toBe(400);

    // Admin approves -> timeline updates and receipt becomes available
    await request(app)
      .patch(`/api/admin/claims/${claimId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', adminNotes: 'Verified Hostel Room 204 engraving.' });

    const receiptRes = await request(app)
      .get(`/api/claims/${claimId}/receipt`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(receiptRes.status).toBe(200);
    expect(receiptRes.body.receipt.receiptNumber).toMatch(/^FND-/);
    expect(receiptRes.body.receipt.item.title).toBe('Found Blue Leather Keychain');
  });

  it('handles listing flags, feedback triage, profile avatar uploads, and orphaned file cleanup', async () => {
    // Flag inappropriate listing
    const flagRes = await request(app)
      .post(`/api/items/${foundItemId}/flag`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ reason: 'spam', details: 'Looks suspicious.' });
    expect(flagRes.status).toBe(201);

    const flagsList = await request(app)
      .get('/api/admin/flags')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(flagsList.status).toBe(200);
    expect(flagsList.body.flags).toHaveLength(1);

    await request(app)
      .patch(`/api/admin/flags/${flagsList.body.flags[0]._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'dismiss' });

    // Feedback submission & admin reply
    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Feature Student',
        email: 'feature@campus.edu',
        type: 'recovery_story',
        rating: 5,
        subject: 'Fast recovery',
        message: 'Recovered my keys smoothly via FindIt portal.',
      });
    expect(fbRes.status).toBe(201);

    await request(app)
      .patch(`/api/admin/feedback/${fbRes.body.feedback._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'resolved', adminReply: 'Glad to help!' });

    const myFb = await request(app)
      .get('/api/feedback/mine')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(myFb.body.feedback[0].adminReply).toBe('Glad to help!');

    // Profile avatar upload & deletion
    const avatarRes = await request(app)
      .post('/api/users/avatar')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('avatar', TINY_PNG, 'avatar.png');
    expect(avatarRes.status).toBe(200);
    expect(avatarRes.body.user.avatarImage).toMatch(/^\/uploads\/avatars\//);

    await request(app)
      .delete('/api/users/avatar')
      .set('Authorization', `Bearer ${studentToken}`);

    // Orphaned file audit & cleanup
    const orphanPath = path.join(UPLOADS_ROOT, 'items', 'items-test-orphan.png');
    fs.writeFileSync(orphanPath, TINY_PNG);

    const auditRes = await request(app)
      .get('/api/admin/uploads/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.report.orphanedCount).toBeGreaterThanOrEqual(1);

    const cleanRes = await request(app)
      .post('/api/admin/uploads/cleanup')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(cleanRes.status).toBe(200);
    expect(cleanRes.body.report.deletedCount).toBeGreaterThanOrEqual(1);
    expect(fs.existsSync(orphanPath)).toBe(false);
  });
});
