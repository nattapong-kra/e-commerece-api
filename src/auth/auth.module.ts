import { InternalServerErrorException, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PasswordService } from './password.service.js';

export function jwtModuleOptions(config: ConfigService): JwtModuleOptions {
  const expiresIn = Number(config.getOrThrow<string>('JWT_EXPIRES_IN'));
  if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
    throw new InternalServerErrorException(
      'JWT_EXPIRES_IN must be a positive integer number of seconds',
    );
  }
  return {
    secret: config.getOrThrow<string>('JWT_SECRET'),
    signOptions: { expiresIn },
  };
}

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions =>
        jwtModuleOptions(config),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PasswordService],
  exports: [PasswordService],
})
export class AuthModule {}
