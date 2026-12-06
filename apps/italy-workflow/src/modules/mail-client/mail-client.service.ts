import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  MailboxCreateDto,
  MailboxDto,
  MailboxListDto,
  MailMessageDetailDto,
  MailMessageListDto,
} from '@vises/contracts';
import { firstValueFrom } from 'rxjs';
import type { ItalyVmsEnv } from '../config/italy-vms-env.types';
import {
  MAIL_CLIENT_HTTP_TIMEOUT_MS,
  MAIL_CLIENT_INBOX_TIMEOUT_MS,
  MAIL_CLIENT_MAILBOXES_PATH,
  MAIL_CLIENT_OTP_TIMEOUT_MESSAGE,
  MAIL_CLIENT_PASSWORD_TIMEOUT_MESSAGE,
  MAIL_CLIENT_POLL_INTERVAL_MS,
  MAIL_CLIENT_SERVICE_KEY_HEADER,
  MAIL_CLIENT_UNAUTHORIZED_MESSAGE,
  MAIL_CLIENT_UPSTREAM_ERROR_MESSAGE,
} from './constants/mail-client.constants';
import {
  buildMailServiceUrl,
  extractFirstPassword,
  extractVerificationCode,
  pauseMs,
} from './utils/mail-client.utils';

/**
 * HTTP client for apps/mail. Never logs address, OTP, password, bodies, or key.
 * Failures throw Nest HttpException (503 upstream/auth, 502 timeout/parse).
 */
@Injectable()
export class MailClientService {
  private readonly logger = new Logger(MailClientService.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService<ItalyVmsEnv, true>,
  ) {}

  async ensureMailbox(ownerExternalId: string): Promise<MailboxDto> {
    const trimmed = ownerExternalId.trim();
    this.logger.log('phase=mail-ensure-list');
    const listed = await this.listMailboxes(trimmed);
    if (listed.items.length > 0) {
      const existing = listed.items[0];
      if (existing !== undefined) {
        this.logger.log(`phase=mail-ensure-reuse mailboxId=${existing.id}`);
        return existing;
      }
    }
    this.logger.log('phase=mail-ensure-create');
    const created = await this.createMailbox(trimmed);
    this.logger.log(`phase=mail-ensure-created mailboxId=${created.id}`);
    return created;
  }

  async waitForVerificationCode(mailboxId: string): Promise<string> {
    this.logger.log(`phase=mail-otp-wait mailboxId=${mailboxId}`);
    const deadline = Date.now() + MAIL_CLIENT_INBOX_TIMEOUT_MS;
    let attempts = 0;
    while (Date.now() < deadline) {
      attempts += 1;
      const code = await this.tryExtractFromInbox(
        mailboxId,
        extractVerificationCode,
      );
      if (code !== undefined) {
        this.logger.log(
          `phase=mail-otp-ready mailboxId=${mailboxId} attempts=${attempts}`,
        );
        return code;
      }
      await pauseMs(MAIL_CLIENT_POLL_INTERVAL_MS);
    }
    this.logger.warn(
      `phase=mail-otp-timeout mailboxId=${mailboxId} attempts=${attempts}`,
    );
    throw this.timeoutException(MAIL_CLIENT_OTP_TIMEOUT_MESSAGE);
  }

  async waitForFirstPassword(mailboxId: string): Promise<string> {
    this.logger.log(`phase=mail-password-wait mailboxId=${mailboxId}`);
    const deadline = Date.now() + MAIL_CLIENT_INBOX_TIMEOUT_MS;
    let attempts = 0;
    while (Date.now() < deadline) {
      attempts += 1;
      const password = await this.tryExtractFromInbox(
        mailboxId,
        extractFirstPassword,
      );
      if (password !== undefined) {
        this.logger.log(
          `phase=mail-password-ready mailboxId=${mailboxId} attempts=${attempts}`,
        );
        return password;
      }
      await pauseMs(MAIL_CLIENT_POLL_INTERVAL_MS);
    }
    this.logger.warn(
      `phase=mail-password-timeout mailboxId=${mailboxId} attempts=${attempts}`,
    );
    throw this.timeoutException(MAIL_CLIENT_PASSWORD_TIMEOUT_MESSAGE);
  }

  private async tryExtractFromInbox(
    mailboxId: string,
    extract: (
      textBody: string | null,
      htmlBody: string | null,
    ) => string | undefined,
  ): Promise<string | undefined> {
    const list = await this.listMessages(mailboxId);
    for (const summary of list.items) {
      const detail = await this.getMessageDetail(mailboxId, summary.id);
      const value = extract(detail.textBody, detail.htmlBody);
      if (value !== undefined) {
        return value;
      }
    }
    return undefined;
  }

  private async listMailboxes(ownerExternalId: string): Promise<MailboxListDto> {
    const url = buildMailServiceUrl(
      this.readBaseUrl(),
      MAIL_CLIENT_MAILBOXES_PATH,
      { ownerExternalId },
    );
    return this.requestJson<MailboxListDto>('GET', url);
  }

  private async createMailbox(ownerExternalId: string): Promise<MailboxDto> {
    const url = buildMailServiceUrl(
      this.readBaseUrl(),
      MAIL_CLIENT_MAILBOXES_PATH,
    );
    const body: MailboxCreateDto = { ownerExternalId };
    return this.requestJson<MailboxDto>('POST', url, body);
  }

  private async listMessages(mailboxId: string): Promise<MailMessageListDto> {
    const url = buildMailServiceUrl(
      this.readBaseUrl(),
      `${MAIL_CLIENT_MAILBOXES_PATH}/${encodeURIComponent(mailboxId)}/messages`,
    );
    return this.requestJson<MailMessageListDto>('GET', url);
  }

  private async getMessageDetail(
    mailboxId: string,
    messageId: string,
  ): Promise<MailMessageDetailDto> {
    const url = buildMailServiceUrl(
      this.readBaseUrl(),
      `${MAIL_CLIENT_MAILBOXES_PATH}/${encodeURIComponent(mailboxId)}/messages/${encodeURIComponent(messageId)}`,
      { markRead: 'true' },
    );
    return this.requestJson<MailMessageDetailDto>('GET', url);
  }

  private readBaseUrl(): string {
    return this.config.get('MAIL_SERVICE_URL', { infer: true }).trim();
  }

  private readServiceKey(): string {
    return this.config
      .get('VISES_MAIL_SERVICE_API_KEY', { infer: true })
      .trim();
  }

  private upstreamException(message: string): HttpException {
    return new HttpException(
      {
        statusCode: 503,
        message,
      },
      503,
    );
  }

  private timeoutException(message: string): HttpException {
    return new HttpException(
      {
        statusCode: 502,
        message,
      },
      502,
    );
  }

  private async requestJson<T>(
    method: 'GET' | 'POST',
    url: string,
    data?: unknown,
  ): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.request<unknown>({
          method,
          url,
          data,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            [MAIL_CLIENT_SERVICE_KEY_HEADER]: this.readServiceKey(),
          },
          timeout: MAIL_CLIENT_HTTP_TIMEOUT_MS,
          validateStatus: () => true,
          transitional: { clarifyTimeoutError: true },
        }),
      );
      if (response.status === 401) {
        this.logger.warn('phase=mail-upstream status=401');
        throw this.upstreamException(MAIL_CLIENT_UNAUTHORIZED_MESSAGE);
      }
      if (response.status < 200 || response.status >= 300) {
        this.logger.warn(`phase=mail-upstream status=${response.status}`);
        throw this.upstreamException(MAIL_CLIENT_UPSTREAM_ERROR_MESSAGE);
      }
      return response.data as T;
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.warn('phase=mail-upstream network-error');
      throw this.upstreamException(MAIL_CLIENT_UPSTREAM_ERROR_MESSAGE);
    }
  }
}
