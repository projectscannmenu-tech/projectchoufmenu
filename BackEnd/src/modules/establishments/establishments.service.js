import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { AppError } from '../../shared/errors/app-error.js';
import { establishmentsRepository } from './establishments.repository.js';
import { usersRepository } from '../users/users.repository.js';
import { slugify } from '../../shared/utils/slugify.js';
import { cloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';

function isDuplicateSlugError(error) {
  return error?.code === 11000 && error?.keyPattern?.slug;
}

export const establishmentsService = {
  async uploadImage(file) {
    if (!env.CLOUDINARY_CONFIGURED) {
      throw new AppError('Image uploads are not configured. Please contact the administrator.', {
        statusCode: 501,
        code: 'IMAGE_UPLOAD_NOT_CONFIGURED',
      });
    }
    if (!file) {
      throw new AppError('Choose an image to upload.', {
        statusCode: 400,
        code: 'IMAGE_REQUIRED',
      });
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream({
        folder: 'choufmenu/establishments',
        resource_type: 'image',
      }, (error, result) => {
        if (error || !result?.secure_url) {
          reject(new AppError('The image could not be uploaded. Please try again.', {
            statusCode: 501,
            code: 'IMAGE_UPLOAD_FAILED',
          }));
          return;
        }
        resolve({ url: result.secure_url });
      });
      uploadStream.end(file.buffer);
    });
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
  async deleteForManager(user, establishmentId) {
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

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await establishmentsRepository.deleteById(establishmentId, { session });
      await usersRepository.removeEstablishment(user.id, establishmentId, session);
    });
  } finally {
    await session.endSession();
  }
},
};

