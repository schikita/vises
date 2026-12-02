import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { MailAttachment } from '../database/entities/mail-attachment.entity';
import { MailMessage } from '../database/entities/mail-message.entity';
import { Mailbox } from '../database/entities/mailbox.entity';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Mailbox, MailMessage, MailAttachment]),
    AuthModule,
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
