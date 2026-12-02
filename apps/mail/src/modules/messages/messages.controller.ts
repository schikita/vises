import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { MailMessageDetailDto, MailMessageListDto } from '@vises/contracts';
import { MailServiceKeyGuard } from '../auth/mail-service-key.guard';
import { GetMessageQueryDto } from './dto/get-message-query.dto';
import { ListMessagesQueryDto } from './dto/list-messages-query.dto';
import { MessagesService } from './messages.service';

@Controller('mailboxes/:mailboxId/messages')
@UseGuards(MailServiceKeyGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  list(
    @Param('mailboxId') mailboxId: string,
    @Query() query: ListMessagesQueryDto,
  ): Promise<MailMessageListDto> {
    return this.messagesService.list(mailboxId, query);
  }

  @Get(':messageId/attachments/:attachmentId')
  downloadAttachment(
    @Param('mailboxId') mailboxId: string,
    @Param('messageId') messageId: string,
    @Param('attachmentId') attachmentId: string,
  ): Promise<StreamableFile> {
    return this.messagesService.downloadAttachment(
      mailboxId,
      messageId,
      attachmentId,
    );
  }

  @Get(':messageId')
  getById(
    @Param('mailboxId') mailboxId: string,
    @Param('messageId') messageId: string,
    @Query() query: GetMessageQueryDto,
  ): Promise<MailMessageDetailDto> {
    return this.messagesService.getById(mailboxId, messageId, query);
  }

  @Post(':messageId/read')
  @HttpCode(HttpStatus.OK)
  markRead(
    @Param('mailboxId') mailboxId: string,
    @Param('messageId') messageId: string,
  ): Promise<MailMessageDetailDto> {
    return this.messagesService.markRead(mailboxId, messageId);
  }

  @Post(':messageId/archive')
  @HttpCode(HttpStatus.OK)
  archive(
    @Param('mailboxId') mailboxId: string,
    @Param('messageId') messageId: string,
  ): Promise<MailMessageDetailDto> {
    return this.messagesService.archive(mailboxId, messageId);
  }
}
