import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from repo root .env or server/.env without failing if absent.
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, './.env') });

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    const app = createApp();
    const server = app.listen(PORT, '127.0.0.1', () => {
      console.log(`[FindIt API] Running locally at http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[FindIt API] Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[FindIt API] Startup failure:', error.message);
    process.exit(1);
  }
}

startServer();
