/**
 * Shared frontend domain metadata synchronized with server/config/constants.js.
 */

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

export const SMART_MATCH_WEIGHT_LIST = [
  { key: 'title', label: 'Item Name', weight: 30 },
  { key: 'category', label: 'Category', weight: 25 },
  { key: 'colour', label: 'Colour', weight: 15 },
  { key: 'location', label: 'Location', weight: 15 },
  { key: 'brand', label: 'Brand', weight: 10 },
  { key: 'description', label: 'Keywords', weight: 5 },
];

export const STATUS_BADGE_MAP = {
  lost: {
    label: 'Lost',
    className:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  found: {
    label: 'Found',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  active: {
    label: 'Active',
    className:
      'bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
  claimed: {
    label: 'Claim Pending',
    className:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  returned: {
    label: 'Returned',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  pending: {
    label: 'Pending Review',
    className:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  approved: {
    label: 'Approved',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  rejected: {
    label: 'Rejected',
    className:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  withdrawn: {
    label: 'Withdrawn',
    className:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  },
  new: {
    label: 'New',
    className:
      'bg-indigo-50 text-[#4F46E5] border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
  reviewed: {
    label: 'Reviewed',
    className:
      'bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
  resolved: {
    label: 'Resolved',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  open: {
    label: 'Open Flag',
    className:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  dismissed: {
    label: 'Dismissed',
    className:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  },
  action_taken: {
    label: 'Action Taken',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
};

export const FEEDBACK_TYPES = [
  { value: 'general', label: 'General Feedback' },
  { value: 'recovery_story', label: 'Recovery Success Story' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'bug', label: 'Bug / Issue Report' },
];

export const FLAG_REASONS = [
  { value: 'spam', label: 'Spam or Commercial Ad' },
  { value: 'duplicate', label: 'Duplicate Listing' },
  { value: 'fake', label: 'Fake or Misleading Details' },
  { value: 'inappropriate', label: 'Inappropriate Content / Image' },
  { value: 'harassment', label: 'Privacy Exposure / Harassment' },
  { value: 'other', label: 'Other Policy Concern' },
];
