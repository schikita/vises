import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { EnsureMailboxDto } from './dto/ensure-mailbox.dto';
import { WaitFirstPasswordDto } from './dto/wait-first-password.dto';
import { WaitVerificationCodeDto } from './dto/wait-verification-code.dto';
import { MailClientService } from './mail-client.service';
import type {
  MailClientEnsureResult,
  MailClientFirstPasswordResult,
  MailClientVerificationCodeResult,
} from './types/mail-client.types';
import { toMailboxProjection } from './utils/mail-client.utils';

@Controller('italy-vms/mail')
export class MailClientController {
  constructor(private readonly mailClient: MailClientService) {}

  @Post('ensure')
  @HttpCode(200)
  async ensure(
    @Body() body: EnsureMailboxDto,
  ): Promise<MailClientEnsureResult> {
    const mailbox = await this.mailClient.ensureMailbox(body.ownerExternalId);
    return toMailboxProjection(mailbox);
  }

  @Post('wait-verification-code')
  @HttpCode(200)
  async waitVerificationCode(
    @Body() body: WaitVerificationCodeDto,
  ): Promise<MailClientVerificationCodeResult> {
    const code = await this.mailClient.waitForVerificationCode(body.mailboxId);
    return { code };
  }

  @Post('wait-first-password')
  @HttpCode(200)
  async waitFirstPassword(
    @Body() body: WaitFirstPasswordDto,
  ): Promise<MailClientFirstPasswordResult> {
    const firstPassword = await this.mailClient.waitForFirstPassword(
      body.mailboxId,
    );
    return { firstPassword };
  }
}
