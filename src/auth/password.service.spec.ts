import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  it('stores a bcrypt hash at cost 10', async () => {
    const hash = await new PasswordService().hash('secret123');

    expect(hash.startsWith('$2b$10$')).toBe(true);
    expect(hash).toHaveLength(60);
    expect(hash).not.toBe('secret123');
  });

  it('compares a plain password with its hash', async () => {
    const service = new PasswordService();
    const passwordHash = await service.hash('secret123');

    await expect(service.compare('secret123', passwordHash)).resolves.toBe(
      true,
    );
    await expect(service.compare('wrong-pass', passwordHash)).resolves.toBe(
      false,
    );
  });
});
