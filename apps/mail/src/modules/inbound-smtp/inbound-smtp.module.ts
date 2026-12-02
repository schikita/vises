import { Module } from '@nestjs/common';
import { MailboxesModule } from '../mailboxes/mailboxes.module';
import { MessagesModule } from '../messages/messages.module';
import { InboundSmtpService } from './inbound-smtp.service';

@Module({
  imports: [MailboxesModule, MessagesModule],
  providers: [InboundSmtpService],
})
export class InboundSmtpModule {}
