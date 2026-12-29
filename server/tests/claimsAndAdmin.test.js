import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

describe('Ownership Claims Privacy, Admin Moderation, Analytics & CSV Export', () => {
  let finderToken = '';
  let claimantToken = '';
  let intruderToken = '';
  let adminToken = '';
  let foundItemId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();

    const finder = await request(app).post('/api/auth/register').send({
      name: 'Finder Student',
      email: 'finder@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026201',
    });
    finderToken = finder.body.token;

    const claimant = await request(app).post('/api/auth/register').send({
      name: 'Claimant Student',
      email: 'claimant@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026202',
    });
    claimantToken = claimant.body.token;

    const intruder = await request(app).post('/api/auth/register').send({
      name: 'Other Student',
      email: 'other@campus.edu',
      password: 'Password@123',
      studentId: 'CS2026203',
    });
    intruderToken = intruder.body.token;

    await User.create({
      name: 'Portal Admin',
      email: 'portal.admin@campus.edu',
      password: 'AdminPassword@123',
      role: 'admin',
      studentId: 'ADMIN777',
    });
    const adm = await request(app).post('/api/auth/login').send({
      email: 'portal.admin@campus.edu',
      password: 'AdminPassword@123',
      portal: 'admin',
    });
    adminToken = adm.body.token;

    // Finder submits found item (starts pending) -> Admin approves it
    const itemRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        title: 'Found Black Sony Headphones',
        type: 'found',
        category: 'Electronics',
        colour: 'Black',
        brand: 'Sony',
        location: 'Central Library',
        dateLostOrFound: '2026-12-23',
        description: 'Found inside black pouch near second floor desk.',
        verificationHint: 'Describe accessory stored inside pouch pocket.',
      });
    foundItemId = itemRes.body.item._id;

    const approveRes = await request(app)
      .patch(`/api/admin/items/${foundItemId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approvalStatus: 'approved' });
    expect(approveRes.status).toBe(200);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('protects private ownership evidence and completes end-to-end admin claim verification', async () => {
    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({
        itemId: foundItemId,
        ownershipProof: 'Gold airline adapter inside zipped side pocket and serial ending 9921.',
        identifyingMarks: 'Small scratch on left earcup.',
      });
    expect(claimRes.status).toBe(201);
    const claimId = claimRes.body.claim._id;

    // Unrelated student must be denied private claim evidence
    const snoopRes = await request(app)
      .get(`/api/claims/${claimId}`)
      .set('Authorization', `Bearer ${intruderToken}`);
    expect(snoopRes.status).toBe(403);

    // Finder sees claim notice without leaked raw private proof
    const finderClaimsRes = await request(app)
      .get('/api/claims/mine')
      .set('Authorization', `Bearer ${finderToken}`);
    expect(finderClaimsRes.status).toBe(200);
    expect(finderClaimsRes.body.receivedClaims[0].ownershipProof).toBeUndefined();
    expect(finderClaimsRes.body.receivedClaims[0].privacyNotice).toBeTruthy();

    // Non-admin student cannot access admin analytics
    const nonAdminRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${claimantToken}`);
    expect(nonAdminRes.status).toBe(403);

    // Admin approves claim -> closes item as returned
    const verifyRes = await request(app)
      .patch(`/api/admin/claims/${claimId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', adminNotes: 'Matched serial ending 9921.' });
    expect(verifyRes.status).toBe(200);

    const itemAfter = await request(app).get(`/api/items/${foundItemId}`);
    expect(itemAfter.body.item.status).toBe('returned');

    // Admin analytics & CSV export work on real database data
    const analyticsRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.analytics.kpis.returnedItems).toBe(1);
    expect(analyticsRes.body.analytics.kpis.recoveryPercentage).toBe(100);

    const csvRes = await request(app)
      .get('/api/admin/export?type=items')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Found Black Sony Headphones');
  });
});
