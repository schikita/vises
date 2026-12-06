import type { MailboxDto } from '@vises/contracts';
import {
  MAIL_CLIENT_FIRST_PASSWORD_CUE_PATTERN,
  MAIL_CLIENT_OTP_PATTERN,
} from '../constants/mail-client.constants';
import type { MailClientMailboxProjection } from '../types/mail-client.types';

export const stripHtmlTags = (value: string): string =>
  value.replace(/<[^>]*>/g, ' ');

export const pauseMs = async (ms: number): Promise<void> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
};

export const buildMailServiceUrl = (
  baseUrl: string,
  path: string,
  query?: Record<string, string>,
): string => {
  const trimmedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${trimmedBase}${normalizedPath}`);
  if (query !== undefined) {
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
};

export const toMailboxProjection = (
  mailbox: MailboxDto,
): MailClientMailboxProjection => ({
  id: mailbox.id,
  address: mailbox.address,
  ownerExternalId: mailbox.ownerExternalId,
});

export const extractVerificationCode = (
  textBody: string | null,
  htmlBody: string | null,
): string | undefined => {
  if (textBody !== null && textBody !== '') {
    const textMatch = textBody.match(MAIL_CLIENT_OTP_PATTERN);
    const fromText = textMatch?.[1];
    if (fromText !== undefined && fromText !== '') {
      return fromText;
    }
  }
  if (htmlBody !== null && htmlBody !== '') {
    const htmlMatch = stripHtmlTags(htmlBody).match(MAIL_CLIENT_OTP_PATTERN);
    const fromHtml = htmlMatch?.[1];
    if (fromHtml !== undefined && fromHtml !== '') {
      return fromHtml;
    }
  }
  return undefined;
};

export const extractFirstPassword = (
  textBody: string | null,
  htmlBody: string | null,
): string | undefined => {
  if (textBody !== null && textBody !== '') {
    const textMatch = textBody.match(MAIL_CLIENT_FIRST_PASSWORD_CUE_PATTERN);
    const fromText = textMatch?.[1];
    if (fromText !== undefined && fromText !== '') {
      return fromText;
    }
  }
  if (htmlBody !== null && htmlBody !== '') {
    const htmlMatch = stripHtmlTags(htmlBody).match(
      MAIL_CLIENT_FIRST_PASSWORD_CUE_PATTERN,
    );
    const fromHtml = htmlMatch?.[1];
    if (fromHtml !== undefined && fromHtml !== '') {
      return fromHtml;
    }
  }
  return undefined;
};
