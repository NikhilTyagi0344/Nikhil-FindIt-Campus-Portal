/**
 * Central domain constants and security configuration for the FindIt backend.
 * Keeping enumerations and algorithm weights in one module prevents schema drift
 * across Mongoose models, Express validators, and the Smart Matching engine.
 */

export const ITEM_TYPES = ['lost', 'found'];

export const ITEM_CATEGORIES = [
  'Electronics',
  'ID Cards & Documents',
  'Books & Notes',
  'Keys & Wallets',
  'Accessories & Wearables',
  'Bags & Luggage',
  'Sports & Lab Gear',
  'Other',
];

export const CAMPUS_LOCATIONS = [
  'Central Library',
  'Academic Block A',
  'Academic Block B',
  'Computer Science Lab',
  'Student Activity Center',
  'Main Cafeteria',
  'Sports Complex',
  'Engineering Workshop',
  'Auditorium Lobby',
  'Hostel Quadrangle',
  'Parking Zone & Main Gate',
  'Campus Security Desk',
];

export const ITEM_COLOURS = [
  'Black',
  'White',
  'Silver',
  'Grey',
  'Blue',
  'Navy',
  'Red',
  'Green',
  'Yellow',
  'Brown',
  'Pink',
  'Purple',
  'Orange',
  'Multi-colour',
];

export const ITEM_STATUSES = ['active', 'claimed', 'returned'];
export const APPROVAL_STATUSES = ['pending', 'approved', 'rejected'];
export const CLAIM_STATUSES = ['pending', 'approved', 'rejected', 'withdrawn'];
export const USER_ROLES = ['student', 'admin'];
export const FEEDBACK_TYPES = ['bug', 'feature', 'recovery_story', 'general'];
export const FEEDBACK_STATUSES = ['new', 'reviewed', 'resolved'];
export const FLAG_REASONS = ['spam', 'inappropriate', 'fake', 'duplicate', 'harassment', 'other'];
export const FLAG_STATUSES = ['open', 'dismissed', 'action_taken'];
export const ITEM_EXPIRY_DAYS = 30;

export const NOTIFICATION_TYPES = [
  'match_found',
  'claim_submitted',
  'claim_approved',
  'claim_rejected',
  'report_approved',
  'report_rejected',
  'item_returned',
  'item_renewed',
  'listing_flagged',
  'feedback_reply',
  'system',
];

/**
 * Exact weighted scoring configuration mandated for the FindIt Smart Matching engine.
 * Weights sum to 1.00 (100%) and execute locally without external AI services.
 */
export const SMART_MATCH_WEIGHTS = Object.freeze({
  title: 0.30,       // 30% - Item name / title token & fuzzy similarity
  category: 0.25,    // 25% - Exact or closely aligned category match
  colour: 0.15,      // 15% - Primary colour similarity
  location: 0.15,    // 15% - Campus zone / building proximity
  brand: 0.10,       // 10% - Brand / manufacturer overlap
  description: 0.05, // 5%  - Description keyword overlap
});

/**
 * Minimum percentage score required for an item pair to appear as a smart match.
 */
export const SMART_MATCH_THRESHOLD = 35;

/**
 * Upload constraints enforced by Multer middleware.
 */
export const UPLOAD_LIMITS = Object.freeze({
  maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024,
  maxItemImages: 4,
  allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
});
