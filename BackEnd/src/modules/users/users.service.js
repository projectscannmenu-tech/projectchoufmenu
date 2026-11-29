import { usersRepository } from './users.repository.js';
import { AppError } from '../../shared/errors/app-error.js';
import { UserRole, UserStatus } from '../../shared/constants/roles.js';
import { hashPassword } from '../../shared/utils/password.js';

function emailConflict() {
  return new AppError('An account with this email already exists', {
    statusCode: 409,
    code: 'EMAIL_ALREADY_EXISTS',
  });
}

function waiterNotFound() {
  return new AppError('Waiter account not found for this establishment', {
    statusCode: 404,
    code: 'WAITER_NOT_FOUND',
  });
}

function isDuplicateEmailError(error) {
  return error?.code === 11000 && error?.keyPattern?.email;
}

export const usersService = {
  async listManagers(filters) {
    return usersRepository.findManagers(filters);
  },

  async getManagerDetails(userId) {
    const manager = await usersRepository.findManagerById(userId);
    if (!manager) {
      throw new AppError('Manager account not found', {
        statusCode: 404,
        code: 'MANAGER_NOT_FOUND',
      });
    }

    const establishments = await usersRepository.findEstablishmentsByManagerId(userId);
    return { ...manager, establishments };
  },

  async updateManagerStatus(userId, status) {
    const user = await usersRepository.updateManagerStatus(userId, status);
    if (!user) {
      throw new AppError('Manager account not found', {
        statusCode: 404,
        code: 'MANAGER_NOT_FOUND',
      });
    }
    return user;
  },

  async disableManager(userId) {
    const user = await usersRepository.disableManager(userId);
    if (!user) {
      throw new AppError('Manager account not found', {
        statusCode: 404,
        code: 'MANAGER_NOT_FOUND',
      });
    }
    return user;
  },

  listWaiters(establishmentId) {
    return usersRepository.findWaitersByEstablishmentId(establishmentId);
  },

  async createWaiter(establishmentId, input) {
    if (await usersRepository.findByEmail(input.email)) throw emailConflict();
    try {
      return await usersRepository.create({
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        passwordHash: await hashPassword(input.password),
        role: UserRole.WAITER,
        status: UserStatus.ACTIVE,
        establishmentId,
        establishmentIds: [],
      });
    } catch (error) {
      if (isDuplicateEmailError(error)) throw emailConflict();
      throw error;
    }
  },

  async updateWaiter(establishmentId, userId, changes) {
    const waiter = await usersRepository.findWaiterById(userId, establishmentId);
    if (!waiter) throw waiterNotFound();

    const updates = { ...changes };
    if (updates.email && updates.email !== waiter.email) {
      const emailOwner = await usersRepository.findByEmail(updates.email);
      if (emailOwner && emailOwner.id !== waiter.id) throw emailConflict();
    }
    if (updates.password) {
      updates.passwordHash = await hashPassword(updates.password);
      delete updates.password;
    }

    try {
      const updated = await usersRepository.updateWaiter(userId, establishmentId, updates);
      if (!updated) throw waiterNotFound();
      return updated;
    } catch (error) {
      if (isDuplicateEmailError(error)) throw emailConflict();
      throw error;
    }
  },

  async disableWaiter(establishmentId, userId) {
    const updated = await usersRepository.updateWaiter(userId, establishmentId, {
      status: UserStatus.DISABLED,
    });
    if (!updated) throw waiterNotFound();
    return updated;
  },
};
