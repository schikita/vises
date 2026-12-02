import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { MailboxDto, MailboxListDto } from '@vises/contracts';
import { MailServiceKeyGuard } from '../auth/mail-service-key.guard';
import { CreateMailboxDto } from './dto/create-mailbox.dto';
import { ListMailboxesQueryDto } from './dto/list-mailboxes-query.dto';
import { MailboxesService } from './mailboxes.service';

@Controller('mailboxes')
@UseGuards(MailServiceKeyGuard)
export class MailboxesController {
  constructor(private readonly mailboxesService: MailboxesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() body: CreateMailboxDto): Promise<MailboxDto> {
    return this.mailboxesService.create(body);
  }

  @Get()
  list(@Query() query: ListMailboxesQueryDto): Promise<MailboxListDto> {
    return this.mailboxesService.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<MailboxDto> {
    return this.mailboxesService.getById(id);
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  archive(@Param('id') id: string): Promise<MailboxDto> {
    return this.mailboxesService.archive(id);
  }
}
