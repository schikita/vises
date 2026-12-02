import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { AppConfigModule } from './modules/config';
import { DatabaseModule } from './modules/database/database.module';
import { HealthModule } from './modules/health/health.module';
import { InboundSmtpModule } from './modules/inbound-smtp/inbound-smtp.module';
import { MailboxesModule } from './modules/mailboxes/mailboxes.module';
import { MessagesModule } from './modules/messages/messages.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    HealthModule,
    AuthModule,
    MailboxesModule,
    MessagesModule,
    InboundSmtpModule,
  ],
})
export class AppModule {}

