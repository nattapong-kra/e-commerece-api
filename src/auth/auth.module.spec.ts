import { ConfigService } from '@nestjs/config';
import { jwtModuleOptions } from './auth.module.js';

function config(values: Record<string, string>): ConfigService {
  const service = new ConfigService(values);
  service.skipProcessEnv = true;
  return service;
}

describe('jwtModuleOptions', () => {
  it('reads the secret and a numeric lifetime in seconds', () => {
    const options = jwtModuleOptions(
      config({ JWT_SECRET: 'test-secret', JWT_EXPIRES_IN: '900' }),
    );

    expect(options.secret).toBe('test-secret');
    expect(options.signOptions?.expiresIn).toBe(900);
    expect(typeof options.signOptions?.expiresIn).toBe('number');
  });

  it('fails when JWT_SECRET is missing', () => {
    const service = config({ JWT_EXPIRES_IN: '900' });

    expect(() => jwtModuleOptions(service)).toThrow(/JWT_SECRET/);
  });

  it('fails when JWT_EXPIRES_IN is missing or not a whole number of seconds', () => {
    expect(() =>
      jwtModuleOptions(config({ JWT_SECRET: 'test-secret' })),
    ).toThrow(/JWT_EXPIRES_IN/);
    expect(() =>
      jwtModuleOptions(
        config({ JWT_SECRET: 'test-secret', JWT_EXPIRES_IN: '15m' }),
      ),
    ).toThrow(/JWT_EXPIRES_IN/);
  });
});
