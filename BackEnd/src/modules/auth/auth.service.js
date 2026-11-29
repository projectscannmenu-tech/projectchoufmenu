import mongoose from 'mongoose';
import { usersRepository } from '../users/users.repository.js';
import { UserRole, UserStatus } from '../../shared/constants/roles.js';
import { AppError } from '../../shared/errors/app-error.js';
import { hashPassword, verifyPassword } from '../../shared/utils/password.js';
import { signAccessToken } from '../../shared/utils/tokens.js';

function isDuplicateEmailError(error) {
  return error?.code === 11000 && error?.keyPattern?.email;
}

export const authService = {
  async registerManager(input) {
    try {
      const user = await usersRepository.create({
        fullName: input.fullName,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        phone: input.phone,
        role: UserRole.MANAGER,
        status: UserStatus.PENDING,
        establishmentIds: [],
      });

      return { id: user.id, fullName: user.fullName, email: user.email, status: user.status };
    } catch (error) {
      if (isDuplicateEmailError(error)) {
        throw new AppError('An account with this email already exists', {
          statusCode: 409,
          code: 'EMAIL_ALREADY_EXISTS',
        });
      }
      throw error;
    }
  },

  async login({ email, password }) {
    const user = await usersRepository.findByEmail(email);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new AppError('Email, password, or account status is invalid', {
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
      });
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError('Email, password, or account status is invalid', {
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
      });
    }

    const establishmentId = user.establishmentId?._id
      ?? user.establishmentId?.id
      ?? user.establishmentId;

    return {
      accessToken: signAccessToken(user),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
        establishmentId: establishmentId ? String(establishmentId) : null,
      },
    };
  },

  async getCurrentUser(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Authenticated account was not found', {
        statusCode: 401,
        code: 'ACCOUNT_UNAVAILABLE',
      });
    }
    const user = await usersRepository.findById(id);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new AppError('Authenticated account was not found', {
        statusCode: 401,
        code: 'ACCOUNT_UNAVAILABLE',
      });
    }
    return user;
  },
};

