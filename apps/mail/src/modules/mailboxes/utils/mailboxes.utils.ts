import { HttpException, HttpStatus } from '@nestjs/common';
import type { MailboxDto } from '@vises/contracts';
import type { Mailbox } from '../../database/entities/mailbox.entity';
import {
  MAILBOX_DEFAULT_LOCAL_PART_SLUG,
  MAILBOX_HEX_ONLY_LOCAL_PART_PATTERN,
  MAILBOX_LOCAL_PART_MAX_LENGTH,
  MAILBOX_LOCAL_PART_PATTERN,
} from '../constants';

/** Lowercase + trim local-part before validate / persist. */
export const normalizeLocalPart = (localPart: string): string =>
  localPart.trim().toLowerCase();

/** True when local-part matches DEC-ADDRESS allowed charset/shape. */
export const isValidLocalPartFormat = (localPart: string): boolean => {
  if (
    localPart.length < 1 ||
    localPart.length > MAILBOX_LOCAL_PART_MAX_LENGTH
  ) {
    return false;
  }
  return MAILBOX_LOCAL_PART_PATTERN.test(localPart);
};

/** True for pure hex-looking local-parts (tempmail smell, DEC-ADDRESS). */
export const isHexOnlyLocalPart = (localPart: string): boolean =>
  MAILBOX_HEX_ONLY_LOCAL_PART_PATTERN.test(localPart);

/**
 * Slug from owner label or external id: keep [a-z0-9._-], collapse separators.
 * Falls back to `mailbox` when empty after strip.
 */
export const slugifyOwnerHint = (hint: string): string => {
  const lowered = hint.trim().toLowerCase();
  const replaced = lowered.replace(/[^a-z0-9]+/g, '.');
  const collapsed = replaced.replace(/\.+/g, '.').replace(/^\.+|\.+$/g, '');
  if (!collapsed) {
    return MAILBOX_DEFAULT_LOCAL_PART_SLUG;
  }
  return collapsed.slice(0, MAILBOX_LOCAL_PART_MAX_LENGTH);
};

/** Build `local@domain` wire address. */
export const buildMailboxAddress = (
  localPart: string,
  domain: string,
): string => `${localPart}@${domain}`;

/**
 * Normalize a full mailbox address for case-insensitive lookup.
 * Trims and lowercases; does not validate shape.
 */
export const normalizeMailboxAddress = (address: string): string =>
  address.trim().toLowerCase();

/**
 * Append numeric suffix for uniqueness (`slug`, `slug2`, …) within max length.
 */
export const withNumericSuffix = (base: string, suffix: number): string => {
  if (suffix <= 1) {
    return base.slice(0, MAILBOX_LOCAL_PART_MAX_LENGTH);
  }
  const suffixText = String(suffix);
  const maxBase = MAILBOX_LOCAL_PART_MAX_LENGTH - suffixText.length;
  return `${base.slice(0, Math.max(1, maxBase))}${suffixText}`;
};

/** Map entity → `@vises/contracts` `MailboxDto`. */
export const mapMailboxToDto = (mailbox: Mailbox): MailboxDto => ({
  id: mailbox.id,
  address: mailbox.address,
  localPart: mailbox.localPart,
  domain: mailbox.domain,
  ownerExternalId: mailbox.ownerExternalId,
  ownerLabel: mailbox.ownerLabel,
  createdAt: mailbox.createdAt.toISOString(),
  archivedAt: mailbox.archivedAt ? mailbox.archivedAt.toISOString() : null,
});

export const throwMailboxNotFound = (): never => {
  throw new HttpException({ detail: 'Mailbox not found' }, HttpStatus.NOT_FOUND);
};

export const throwMailboxConflict = (): never => {
  throw new HttpException(
    { detail: 'Mailbox address already exists' },
    HttpStatus.CONFLICT,
  );
};

export const throwInvalidLocalPart = (detail: string): never => {
  throw new HttpException({ detail }, HttpStatus.BAD_REQUEST);
};

export const throwInvalidDomain = (): never => {
  throw new HttpException(
    { detail: 'Domain must match MAIL_DOMAIN' },
    HttpStatus.BAD_REQUEST,
  );
};
