import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import './bootstrap-env';
import { resolveBackendEnvPath, validateEnv } from './utils';

/**
 * Global Nest ConfigModule for `@vises/mail`.
 * Application code must use ConfigService, not process.env.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolveBackendEnvPath(),
      validate: validateEnv,
    }),
  ],
})
export class AppConfigModule {}
