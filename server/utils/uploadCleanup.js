import fs from 'fs';
import path from 'path';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';
import { UPLOADS_ROOT } from '../middleware/uploadMiddleware.js';

const SCANNED_FOLDERS = ['items', 'claims', 'avatars'];

/**
 * Audits local upload directories against active MongoDB document references and
 * optionally deletes orphaned image files older than `minAgeMinutes`.
 */
export async function scanOrphanedUploads({ dryRun = true, minAgeMinutes = 10 } = {}) {
  const [items, claims, users] = await Promise.all([
    Item.find({}, 'images').lean(),
    Claim.find({ proofImage: { $ne: '' } }, 'proofImage').lean(),
    User.find({ avatarImage: { $ne: '' } }, 'avatarImage').lean(),
  ]);

  const referencedPaths = new Set();
  for (const item of items) {
    for (const img of item.images || []) {
      if (img) referencedPaths.add(img);
    }
  }
  for (const claim of claims) {
    if (claim.proofImage) referencedPaths.add(claim.proofImage);
  }
  for (const user of users) {
    if (user.avatarImage) referencedPaths.add(user.avatarImage);
  }

  const cutoffMs = Date.now() - Math.max(0, minAgeMinutes) * 60 * 1000;
  const scanned = [];
  const orphaned = [];
  const deleted = [];

  for (const folder of SCANNED_FOLDERS) {
    const dirPath = path.join(UPLOADS_ROOT, folder);
    if (!fs.existsSync(dirPath)) continue;

    const entries = fs.readdirSync(dirPath);
    for (const filename of entries) {
      if (filename === '.gitkeep') continue;
      const fullPath = path.join(dirPath, filename);
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;

      const publicPath = `/uploads/${folder}/${filename}`;
      scanned.push({ path: publicPath, sizeBytes: stat.size });

      const isReferenced = referencedPaths.has(publicPath);
      const isOldEnough = stat.mtimeMs <= cutoffMs;

      if (!isReferenced && isOldEnough) {
        orphaned.push({ path: publicPath, sizeBytes: stat.size });
        if (!dryRun) {
          fs.unlinkSync(fullPath);
          deleted.push(publicPath);
        }
      }
    }
  }

  const reclaimableBytes = orphaned.reduce((sum, file) => sum + file.sizeBytes, 0);

  return {
    dryRun,
    totalScanned: scanned.length,
    referencedCount: referencedPaths.size,
    orphanedCount: orphaned.length,
    deletedCount: deleted.length,
    reclaimableBytes,
    orphanedFiles: orphaned,
    deletedFiles: deleted,
  };
}
