import 'dotenv/config';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_USERNAME: z.string().optional(),
  MONGODB_PASSWORD: z.string().optional(),
  MONGODB_URI: z.string().min(1),
  MONGODB_DB_NAME: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default('1d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  CORS_ORIGINS: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = environmentSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map(({ path, message }) => `${path.join('.')}: ${message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

const cloudinaryValues = [
  parsed.data.CLOUDINARY_CLOUD_NAME,
  parsed.data.CLOUDINARY_API_KEY,
  parsed.data.CLOUDINARY_API_SECRET,
];
const cloudinaryConfigured = cloudinaryValues.every(Boolean);

if (cloudinaryValues.some(Boolean) && !cloudinaryConfigured) {
  throw new Error('Set all three Cloudinary environment variables or leave all of them empty.');
}

export const env = Object.freeze({
  ...parsed.data,
  CORS_ORIGINS: (parsed.data.CORS_ORIGINS ?? parsed.data.CLIENT_URL)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  CLOUDINARY_CONFIGURED: cloudinaryConfigured,
});

