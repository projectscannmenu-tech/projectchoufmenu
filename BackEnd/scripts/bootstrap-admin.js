import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { User } from '../src/modules/users/users.model.js';
import { UserRole, UserStatus } from '../src/shared/constants/roles.js';
import { hashPassword } from '../src/shared/utils/password.js';

async function bootstrapAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const phone = process.env.ADMIN_PHONE?.trim();

  if (!email || !password || !fullName) {
    throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_FULL_NAME in the local environment.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  }

  await connectDatabase();
  try {
    if (await User.exists({ email })) {
      throw new Error('An account with ADMIN_EMAIL already exists.');
    }

    await User.create({
      fullName,
      email,
      passwordHash: await hashPassword(password),
      phone,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      establishmentIds: [],
    });
    console.info('Initial admin account created.');
  } finally {
    if (mongoose.connection.readyState !== 0) await disconnectDatabase();
  }
}

bootstrapAdmin().catch((error) => {
  console.error(`Admin bootstrap failed: ${error.message}`);
  process.exitCode = 1;
});
