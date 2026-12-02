import { Injectable } from '@nestjs/common';
import type { TempMailPage } from './types/temp-mail-page.types';
import {
  clickTempMailBack,
  openFirstInboxMessage,
  openTempMailPage,
  readMailboxAddress,
  readMailboxConfirmationCode,
} from './utils/temp-mail.utils';

@Injectable()
export class TempMailService {
  async openPage(page: TempMailPage): Promise<void> {
    await openTempMailPage(page);
  }

  async readAddress(page: TempMailPage): Promise<string> {
    return readMailboxAddress(page);
  }

  async openInboxMessage(page: TempMailPage): Promise<void> {
    await openFirstInboxMessage(page);
  }

  async readConfirmationCode(page: TempMailPage): Promise<string> {
    return readMailboxConfirmationCode(page);
  }

  async clickBack(page: TempMailPage): Promise<void> {
    await clickTempMailBack(page);
  }
}
