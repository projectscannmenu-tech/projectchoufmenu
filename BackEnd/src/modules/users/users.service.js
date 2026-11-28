import { usersRepository } from './users.repository.js';
import { AppError } from '../../shared/errors/app-error.js';

export const usersService = {
  async listManagers() {
    return usersRepository.findManagers();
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
};
