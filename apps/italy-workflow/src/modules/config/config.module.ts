import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateItalyVmsEnv } from './validate-italy-vms-env.util';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateItalyVmsEnv,
    }),
  ],
})
export class AppConfigModule {}
