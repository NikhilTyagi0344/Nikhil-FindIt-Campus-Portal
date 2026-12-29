import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import Notification from '../models/Notification.js';
import Bookmark from '../models/Bookmark.js';
import ActivityLog from '../models/ActivityLog.js';
import Feedback from '../models/Feedback.js';
import ListingFlag from '../models/ListingFlag.js';
import { SEED_ITEMS, SEED_USERS } from './seedData.js';
import { generateDemoItemImage } from '../utils/demoImageGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DEMO_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
const DEMO_STUDENT_PASSWORD = process.env.SEED_STUDENT_PASSWORD || 'Student@123';

/**
 * Reusable database seed script populating local MongoDB with realistic demo data.
 * Safe to re-run: clears existing FindIt collections and creates clean linked entities.
 */
async function seedDatabase() {
  try {
    await connectDB();
    console.log('[FindIt Seed] Clearing existing collections...');

    await Promise.all([
      ActivityLog.deleteMany({}),
      Notification.deleteMany({}),
      Bookmark.deleteMany({}),
      ListingFlag.deleteMany({}),
      Feedback.deleteMany({}),
      Claim.deleteMany({}),
      Item.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('[FindIt Seed] Creating 1 admin and 10 student accounts...');
    const createdUsers = [];
    for (const userEntry of SEED_USERS) {
      const password =
        userEntry.role === 'admin' ? DEMO_ADMIN_PASSWORD : DEMO_STUDENT_PASSWORD;
      const user = await User.create({
        ...userEntry,
        password,
      });
      createdUsers.push(user);
    }

    const adminUser = createdUsers[0];

    console.log('[FindIt Seed] Generating local demo thumbnails & 30 item reports...');
    const createdItems = [];
    for (let i = 0; i < SEED_ITEMS.length; i += 1) {
      const entry = SEED_ITEMS[i];
      const reporter = createdUsers[entry.reporterIdx] || createdUsers[1];
      const returnedTo =
        entry.returnedToIdx !== undefined ? createdUsers[entry.returnedToIdx]._id : null;

      const localDemoImage = generateDemoItemImage(entry, i);
      // Set Aarav's first item to expire in 3 days so expiry countdown & renewal UI show immediately.
      const defaultExpiry = new Date(
        (entry.createdAt ? entry.createdAt.getTime() : Date.now()) + 30 * 24 * 60 * 60 * 1000
      );
      const itemExpiry = i === 0 ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) : defaultExpiry;

      const item = await Item.create({
        title: entry.title,
        type: entry.type,
        category: entry.category,
        colour: entry.colour,
        brand: entry.brand,
        location: entry.location,
        dateLostOrFound: entry.dateLostOrFound,
        description: entry.description,
        handoverLocation: entry.handoverLocation,
        verificationHint: entry.verificationHint || '',
        images: [localDemoImage],
        approvalStatus: entry.approvalStatus,
        status: entry.status,
        reportedBy: reporter._id,
        approvedBy: entry.approvalStatus === 'approved' ? adminUser._id : null,
        returnedAt: entry.returnedAt || null,
        returnedTo,
        expiresAt: itemExpiry,
        flagsCount: i === 18 ? 1 : 0,
        isFlagged: i === 18,
        viewsCount: Math.floor(Math.random() * 48) + 6,
        createdAt: entry.createdAt,
        updatedAt: entry.createdAt,
      });

      createdItems.push(item);
    }

    // Create sample ownership claims (pending, approved, rejected) with private proof
    const casioFound = createdItems[3];
    const sonyFound = createdItems[9];
    const fossilFound = createdItems[10];
    const dellReturned = createdItems[22];

    const claims = await Claim.insertMany([
      {
        item: casioFound._id,
        claimant: createdUsers[3]._id, // Rohan Verma
        status: 'pending',
        receiptNumber: 'FND-20261227-RV01',
        ownershipProof:
          'My initials "R.V." are etched on the back battery cover and there is a small blue tape tab on the inside of the slide lid.',
        identifyingMarks: 'Scratch above the SHIFT key and ME-2024 roll label inside cover.',
        contactPhone: createdUsers[3].phone,
        lostDateApprox: casioFound.dateLostOrFound,
        timeline: [
          {
            status: 'pending',
            label: 'Claim Submitted',
            note: 'Private ownership evidence submitted by Rohan Verma.',
            actorName: createdUsers[3].name,
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ],
      },
      {
        item: sonyFound._id,
        claimant: createdUsers[5]._id, // Kabir Malhotra
        status: 'pending',
        receiptNumber: 'FND-20261228-KM02',
        ownershipProof:
          'Inside the zipped cable pocket is a gold 3.5mm-to-airline adapter and my custom preset EQ named "Studio Warm".',
        identifyingMarks: 'Tiny scuff on the left hinge cup.',
        contactPhone: createdUsers[5].phone,
        lostDateApprox: sonyFound.dateLostOrFound,
        timeline: [
          {
            status: 'pending',
            label: 'Claim Submitted',
            note: 'Private ownership evidence submitted by Kabir Malhotra.',
            actorName: createdUsers[5].name,
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          },
        ],
      },
      {
        item: fossilFound._id,
        claimant: createdUsers[1]._id, // Aarav Sharma
        status: 'rejected',
        receiptNumber: 'FND-20261224-AS03',
        ownershipProof: 'Brown leather wallet possibly containing an old bus pass.',
        identifyingMarks: 'Unsure of exact receipt.',
        contactPhone: createdUsers[1].phone,
        adminNotes: 'Claimant details did not match the metro card ID and printed receipt inside.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        timeline: [
          {
            status: 'pending',
            label: 'Claim Submitted',
            note: 'Private ownership evidence submitted by Aarav Sharma.',
            actorName: createdUsers[1].name,
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'rejected',
            label: 'Verification Declined',
            note: 'Claimant details did not match the metro card ID and printed receipt inside.',
            actorName: adminUser.name,
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
        ],
      },
      {
        item: dellReturned._id,
        claimant: createdUsers[1]._id, // Aarav Sharma
        status: 'approved',
        receiptNumber: 'FND-20261116-AS04',
        ownershipProof:
          'Original Dell 65W charger with Velcro cable wrap marked with green electrical tape near the USB-C tip.',
        identifyingMarks: 'Green tape loop near plug.',
        contactPhone: createdUsers[1].phone,
        adminNotes: 'Matched serial tag and green tape loop at Campus Security Desk.',
        reviewedBy: adminUser._id,
        reviewedAt: dellReturned.returnedAt,
        timeline: [
          {
            status: 'pending',
            label: 'Claim Submitted',
            note: 'Private ownership evidence submitted by Aarav Sharma.',
            actorName: createdUsers[1].name,
            timestamp: new Date(dellReturned.returnedAt.getTime() - 24 * 60 * 60 * 1000),
          },
          {
            status: 'approved',
            label: 'Verified & Approved',
            note: 'Matched serial tag and green tape loop at Campus Security Desk.',
            actorName: adminUser.name,
            timestamp: dellReturned.returnedAt,
          },
        ],
      },
    ]);

    // Seed sample Feedback & Recovery Stories plus 1 Flagged Listing for Admin triage
    await Feedback.insertMany([
      {
        user: createdUsers[1]._id,
        name: createdUsers[1].name,
        email: createdUsers[1].email,
        type: 'recovery_story',
        rating: 5,
        subject: 'Recovered my Dell charger within 24 hours!',
        message: 'Smart Matching paired my lost charger inquiry with the Computer Science Lab post right away, and pickup at Security Desk was smooth.',
        status: 'resolved',
        adminReply: 'Thrilled to hear FindIt helped recover your charger quickly!',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        user: createdUsers[2]._id,
        name: createdUsers[2].name,
        email: createdUsers[2].email,
        type: 'feature',
        rating: 5,
        subject: 'Printable QR flyers for Central Library bulletin boards',
        message: 'Having QR codes on lost item posters makes it super easy for students walking past library boards to scan and verify found items.',
        status: 'new',
      },
      {
        user: createdUsers[3]._id,
        name: createdUsers[3].name,
        email: createdUsers[3].email,
        type: 'general',
        rating: 4,
        subject: 'Great dark mode readability during late evening lab hours',
        message: 'The dark theme contrast and instant search suggestions save a lot of time.',
        status: 'reviewed',
        adminReply: 'Thank you Rohan! Keep the feedback coming.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    ]);

    await ListingFlag.create({
      item: createdItems[18]._id,
      reportedBy: createdUsers[4]._id,
      reason: 'duplicate',
      details: 'Possible duplicate flash drive report posted near Academic Block B earlier this week.',
      status: 'open',
    });

    // Seed Bookmarks for primary demo student (Aarav Sharma) and others
    await Bookmark.insertMany([
      { user: createdUsers[1]._id, item: createdItems[1]._id },
      { user: createdUsers[1]._id, item: createdItems[5]._id },
      { user: createdUsers[1]._id, item: createdItems[9]._id },
      { user: createdUsers[2]._id, item: createdItems[0]._id },
      { user: createdUsers[3]._id, item: createdItems[3]._id },
    ]);

    // Seed realistic Notifications
    await Notification.insertMany([
      {
        recipient: createdUsers[1]._id,
        type: 'match_found',
        title: '90% Smart Match Found',
        message: `Found report "${createdItems[1].title}" closely matches your lost AirPods report.`,
        relatedItem: createdItems[1]._id,
        isRead: false,
      },
      {
        recipient: createdUsers[1]._id,
        type: 'claim_approved',
        title: 'Previous Claim Approved & Returned',
        message: `Your claim for "${dellReturned.title}" was verified and handed over.`,
        relatedItem: dellReturned._id,
        relatedClaim: claims[3]._id,
        isRead: true,
      },
      {
        recipient: createdUsers[3]._id,
        type: 'match_found',
        title: '82% Smart Match Found',
        message: `A black Casio calculator found in Computer Science Lab matches your lost report.`,
        relatedItem: casioFound._id,
        isRead: false,
      },
      {
        recipient: createdUsers[4]._id,
        type: 'claim_submitted',
        title: 'New Ownership Claim Submitted',
        message: `A student submitted private verification proof for "${casioFound.title}".`,
        relatedItem: casioFound._id,
        relatedClaim: claims[0]._id,
        isRead: false,
      },
      {
        recipient: createdUsers[2]._id,
        type: 'report_approved',
        title: 'Report Approved & Published',
        message: `Your found report "${createdItems[1].title}" is now visible across campus.`,
        relatedItem: createdItems[1]._id,
        isRead: true,
      },
    ]);

    // Seed initial ActivityLogs for Admin Audit Trail
    await ActivityLog.insertMany([
      {
        actor: adminUser._id,
        actorName: adminUser.name,
        actorRole: 'admin',
        action: 'SYSTEM_SEEDED',
        entityType: 'System',
        details: 'Initialized local FindIt database with 11 users and 30 campus item listings.',
      },
      {
        actor: createdUsers[1]._id,
        actorName: createdUsers[1].name,
        actorRole: 'student',
        action: 'ITEM_CREATED',
        entityType: 'Item',
        entityId: createdItems[0]._id,
        details: `Reported lost item "${createdItems[0].title}" at ${createdItems[0].location}`,
      },
      {
        actor: createdUsers[3]._id,
        actorName: createdUsers[3].name,
        actorRole: 'student',
        action: 'CLAIM_SUBMITTED',
        entityType: 'Claim',
        entityId: claims[0]._id,
        details: `Submitted ownership claim for "${casioFound.title}"`,
      },
      {
        actor: adminUser._id,
        actorName: adminUser.name,
        actorRole: 'admin',
        action: 'CLAIM_APPROVED',
        entityType: 'Claim',
        entityId: claims[3]._id,
        details: `Verified ownership claim and closed "${dellReturned.title}" as returned`,
      },
    ]);

    console.log('\n[FindIt Seed] Database populated successfully!');
    console.log(`  Users: ${createdUsers.length} (1 Admin, 10 Students)`);
    console.log(`  Items: ${createdItems.length} (22 Approved, 4 Pending, 4 Returned)`);
    console.log(`  Claims: ${claims.length} | Demo Admin: admin@findit.campus.edu / ${DEMO_ADMIN_PASSWORD}`);
    console.log(`  Demo Student: aarav.sharma@campus.edu / ${DEMO_STUDENT_PASSWORD}\n`);

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[FindIt Seed Error]', error);
    await disconnectDB();
    process.exit(1);
  }
}

seedDatabase();
