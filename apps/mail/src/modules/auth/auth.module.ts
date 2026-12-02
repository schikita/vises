import { Module } from '@nestjs/common';
import { MailServiceKeyGuard } from './mail-service-key.guard';

@Module({
  providers: [MailServiceKeyGuard],
  exports: [MailServiceKeyGuard],
})
export class AuthModule {}
