import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule, jwtModuleOptions } from './auth.module.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { refreshTokenConfig } from './jwt-config.js';
import { RolesGuard } from './roles.guard.js';

interface GuardProvider {
  provide: unknown;
  useClass: unknown;
}

function isGuardProvider(value: unknown): value is GuardProvider {
  return (
    typeof value === 'object' &&
    value !== null &&
    'provide' in value &&
    'useClass' in value
  );
}

function config(values: Record<string, string>): ConfigService {
  const service = new ConfigService(values);
  service.skipProcessEnv = true;
  return service;
}

describe('AuthModule', () => {
  it('registers JwtAuthGuard through APP_GUARD', () => {
    const providers: unknown = Reflect.getMetadata('providers', AuthModule);
    if (!Array.isArray(providers)) {
      throw new Error('AuthModule providers metadata missing');
    }
    const guards = providers.filter(
      (provider: unknown): provider is GuardProvider =>
        isGuardProvider(provider) && provider.provide === APP_GUARD,
    );
    expect(guards.map((guard) => guard.useClass)).toEqual([
      JwtAuthGuard,
      RolesGuard,
    ]);
  });
});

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

describe('refreshTokenConfig', () => {
  it('reads a separate secret and a numeric lifetime in seconds', () => {
    expect(
      refreshTokenConfig(
        config({
          JWT_REFRESH_SECRET: 'refresh-secret',
          JWT_REFRESH_EXPIRES_IN: '604800',
        }),
      ),
    ).toEqual({ secret: 'refresh-secret', expiresIn: 604800 });
  });

  it('fails when JWT_REFRESH_SECRET is missing', () => {
    expect(() =>
      refreshTokenConfig(config({ JWT_REFRESH_EXPIRES_IN: '604800' })),
    ).toThrow(/JWT_REFRESH_SECRET/);
  });

  it('fails when JWT_REFRESH_EXPIRES_IN is missing or not a whole number of seconds', () => {
    expect(() =>
      refreshTokenConfig(config({ JWT_REFRESH_SECRET: 'refresh-secret' })),
    ).toThrow(/JWT_REFRESH_EXPIRES_IN/);
    expect(() =>
      refreshTokenConfig(
        config({
          JWT_REFRESH_SECRET: 'refresh-secret',
          JWT_REFRESH_EXPIRES_IN: '7d',
        }),
      ),
    ).toThrow(/JWT_REFRESH_EXPIRES_IN/);
  });
});
