import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface RefreshTokenConfig {
  secret: string;
  expiresIn: number;
}

export function readExpiresIn(config: ConfigService, key: string): number {
  const expiresIn = Number(config.getOrThrow<string>(key));
  if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
    throw new InternalServerErrorException(
      `${key} must be a positive integer number of seconds`,
    );
  }
  return expiresIn;
}

export function refreshTokenConfig(config: ConfigService): RefreshTokenConfig {
  return {
    secret: config.getOrThrow<string>('JWT_REFRESH_SECRET'),
    expiresIn: readExpiresIn(config, 'JWT_REFRESH_EXPIRES_IN'),
  };
}
