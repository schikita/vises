import type { MailboxDto } from '@vises/contracts';

/** Safe mailbox projection for verification HTTP responses. */
export type MailClientMailboxProjection = {
  id: string;
  address: string;
  ownerExternalId: string;
};

export type MailClientEnsureResult = MailClientMailboxProjection;

export type MailClientVerificationCodeResult = {
  code: string;
};

export type MailClientFirstPasswordResult = {
  firstPassword: string;
};

export type MailClientEnsureMailboxResult = MailboxDto;
