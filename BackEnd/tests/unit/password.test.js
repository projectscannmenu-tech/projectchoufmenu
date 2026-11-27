import { hashPassword, verifyPassword } from '../../src/shared/utils/password.js';

describe('password utilities', () => {
  test('hashes passwords and verifies only the matching password', async () => {
    const hash = await hashPassword('correct-horse-battery-staple');

    expect(hash).not.toBe('correct-horse-battery-staple');
    await expect(verifyPassword('correct-horse-battery-staple', hash)).resolves.toBe(true);
    await expect(verifyPassword('another-password', hash)).resolves.toBe(false);
  });
});

