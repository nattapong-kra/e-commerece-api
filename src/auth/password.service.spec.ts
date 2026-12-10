import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  it('stores a bcrypt hash at cost 10', async () => {
    const hash = await new PasswordService().hash('secret123');

    expect(hash.startsWith('$2b$10$')).toBe(true);
    expect(hash).toHaveLength(60);
    expect(hash).not.toBe('secret123');
  });
});
