import mongoose from 'mongoose';

/**
 * Establishes a reusable Mongoose connection to the local MongoDB instance.
 * Defaults to mongodb://127.0.0.1:27017/findit (or TEST_MONGO_URI in test runs)
 * so the application operates cleanly offline without external cloud dependencies.
 */
export async function connectDB(customUri) {
  const isTest = process.env.NODE_ENV === 'test';
  const defaultUri = isTest
    ? 'mongodb://127.0.0.1:27017/findit_test'
    : 'mongodb://127.0.0.1:27017/findit';

  const mongoUri =
    customUri ||
    (isTest ? process.env.TEST_MONGO_URI : process.env.MONGO_URI) ||
    defaultUri;

  // Reuse an active connection when running multiple Vitest suites in one process.
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });

  if (!isTest) {
    console.log(`[FindIt DB] Connected to MongoDB at ${connection.connection.host}/${connection.connection.name}`);
  }

  return connection.connection;
}

/**
 * Cleanly closes the MongoDB connection during test teardown or server shutdown.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
