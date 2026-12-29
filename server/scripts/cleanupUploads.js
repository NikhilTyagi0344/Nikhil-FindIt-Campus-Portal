import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { scanOrphanedUploads } from '../utils/uploadCleanup.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function runCleanup() {
  const dryRun = process.argv.includes('--dry-run');
  await connectDB();
  const report = await scanOrphanedUploads({ dryRun, minAgeMinutes: 0 });
  console.log('[FindIt Upload Cleanup]', JSON.stringify(report, null, 2));
  await disconnectDB();
}

runCleanup().catch(async (err) => {
  console.error('[FindIt Upload Cleanup Error]', err);
  await disconnectDB();
  process.exit(1);
});
