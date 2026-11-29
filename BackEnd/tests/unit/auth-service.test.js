import { jest } from '@jest/globals';

const usersRepository = {
  create: jest.fn(),
  findByEmail: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));

const { authService } = await import('../../src/modules/auth/auth.service.js');
const { UserRole, UserStatus } = await import('../../src/shared/constants/roles.js');
const { hashPassword, verifyPassword } = await import('../../src/shared/utils/password.js');

describe('auth service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('registers a manager with a hashed password and pending status', async () => {
    const input = {
      fullName: 'Demo Manager',
      email: 'manager@example.com',
      password: 'secure-password-123',
    };
    usersRepository.create.mockImplementation(async (user) => ({
      id: 'manager-id',
      fullName: user.fullName,
      email: user.email,
      status: user.status,
    }));

    await expect(authService.registerManager(input)).resolves.toEqual({
      id: 'manager-id',
      fullName: input.fullName,
      email: input.email,
      status: UserStatus.PENDING,
    });

    const [savedUser] = usersRepository.create.mock.calls[0];
    expect(savedUser.role).toBe(UserRole.MANAGER);
    expect(savedUser.status).toBe(UserStatus.PENDING);
    await expect(verifyPassword(input.password, savedUser.passwordHash)).resolves.toBe(true);
  });

  test('returns an access token only for an active account with a matching password', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      id: 'manager-id',
      fullName: 'Demo Manager',
      email: 'manager@example.com',
      role: UserRole.MANAGER,
      status: UserStatus.ACTIVE,
      passwordHash: await hashPassword('secure-password-123'),
    });

    const result = await authService.login({
      email: 'manager@example.com',
      password: 'secure-password-123',
    });

    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.user).toMatchObject({
      id: 'manager-id',
      role: UserRole.MANAGER,
      status: UserStatus.ACTIVE,
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  test('returns the waiter establishment identifier for the server workspace', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      id: 'waiter-id',
      fullName: 'Test Waiter',
      email: 'waiter@example.com',
      role: UserRole.WAITER,
      status: UserStatus.ACTIVE,
      establishmentId: 'establishment-id',
      passwordHash: await hashPassword('secure-password-123'),
    });

    const result = await authService.login({
      email: 'waiter@example.com',
      password: 'secure-password-123',
    });

    expect(result.user.establishmentId).toBe('establishment-id');
  });

  test('rejects login for a pending account', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      id: 'manager-id',
      fullName: 'Demo Manager',
      email: 'manager@example.com',
      role: UserRole.MANAGER,
      status: UserStatus.PENDING,
      passwordHash: 'not-used-for-pending-user',
    });

    await expect(authService.login({
      email: 'manager@example.com',
      password: 'secure-password-123',
    })).rejects.toMatchObject({ statusCode: 401, code: 'INVALID_CREDENTIALS' });
  });

  test('maps duplicate email errors to a conflict response', async () => {
    usersRepository.create.mockRejectedValue({
      code: 11000,
      keyPattern: { email: 1 },
    });

    await expect(authService.registerManager({
      fullName: 'Demo Manager',
      email: 'manager@example.com',
      password: 'secure-password-123',
    })).rejects.toMatchObject({ statusCode: 409, code: 'EMAIL_ALREADY_EXISTS' });
  });
});
