import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { AppError } from '../../shared/errors/app-error.js';
import { establishmentsRepository } from './establishments.repository.js';
import { usersRepository } from '../users/users.repository.js';
import { slugify } from '../../shared/utils/slugify.js';

function isDuplicateSlugError(error) {
  return error?.code === 11000 && error?.keyPattern?.slug;
}

export const establishmentsService = {
  async listForAdmin(filters) {
    return establishmentsRepository.findForAdmin(filters);
  },

  async listForUser(user) {
    return establishmentsRepository.findByManager(user.id);
  },

  async createForManager(manager, input) {
    const session = await mongoose.startSession();
    let created;
    try {
      await session.withTransaction(async () => {
        const slug = `${slugify(input.name) || 'establishment'}-${randomUUID().slice(0, 8)}`;
        created = await establishmentsRepository.create({
          ...input,
          managerId: manager.id,
          slug,
        }, { session });

        const linkResult = await usersRepository.addEstablishment(manager.id, created.id, session);
        if (linkResult.matchedCount !== 1) {
          throw new AppError('Manager account was not found', {
            statusCode: 404,
            code: 'MANAGER_NOT_FOUND',
          });
        }
      });
    } catch (error) {
      if (isDuplicateSlugError(error)) {
        throw new AppError('Could not generate a unique establishment URL', {
          statusCode: 409,
          code: 'SLUG_CONFLICT',
        });
      }
      throw error;
    } finally {
      await session.endSession();
    }
    return created;
  },

  async updateForManager(user, establishmentId, changes) {
    const establishment = await establishmentsRepository.findById(establishmentId);
    if (!establishment) {
      throw new AppError('Establishment not found', { statusCode: 404, code: 'NOT_FOUND' });
    }
    if (establishment.managerId.toString() !== user.id) {
      throw new AppError('You are not allowed to access this establishment', {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }
    return establishmentsRepository.updateById(establishmentId, changes);
  },
};

