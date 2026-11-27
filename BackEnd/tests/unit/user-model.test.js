import { User } from '../../src/modules/users/users.model.js';
import { UserRole, UserStatus } from '../../src/shared/constants/roles.js';

describe('user model role relationships', () => {
  test('requires a single establishment for waiter accounts', async () => {
    const waiter = new User({
      fullName: 'Test Waiter',
      email: 'waiter@example.com',
      passwordHash: 'already-hashed',
      role: UserRole.WAITER,
      status: UserStatus.ACTIVE,
    });

    await expect(waiter.validate()).rejects.toThrow(/must belong to an establishment/);
  });
});
