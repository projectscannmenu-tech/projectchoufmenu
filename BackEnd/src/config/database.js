import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDatabase() {
  mongoose.set('autoIndex', env.NODE_ENV !== 'production');
  const options = { serverSelectionTimeoutMS: 10_000 };
  if (env.MONGODB_DB_NAME) options.dbName = env.MONGODB_DB_NAME;

  try {
    await mongoose.connect(process.env.MONGODB_URI, options);
  } catch (error) {
    logger.error({ errorName: error.name, errorCode: error.code }, 'MongoDB Atlas connection failed');
    throw new Error(
      'MongoDB Atlas connection failed. Check the URI, credentials, network access, and cluster status.',
      { cause: error },
    );
  }

  logger.info('Connected to MongoDB Atlas');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

