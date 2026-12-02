import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import type { MailboxDto, MailboxListDto } from '@vises/contracts';
import {
  IsNull,
  QueryFailedError,
  type FindOptionsWhere,
  type Repository,
} from 'typeorm';
import type { AppEnv } from '../config';
import { Mailbox } from '../database/entities/mailbox.entity';
import {
  MAILBOX_DEFAULT_LOCAL_PART_SLUG,
  POSTGRES_UNIQUE_VIOLATION,
} from './constants';
import type { CreateMailboxDto } from './dto/create-mailbox.dto';
import type { ListMailboxesQueryDto } from './dto/list-mailboxes-query.dto';
import {
  buildMailboxAddress,
  isHexOnlyLocalPart,
  isValidLocalPartFormat,
  mapMailboxToDto,
  normalizeLocalPart,
  normalizeMailboxAddress,
  slugifyOwnerHint,
  throwInvalidDomain,
  throwInvalidLocalPart,
  throwMailboxConflict,
  throwMailboxNotFound,
  withNumericSuffix,
} from './utils';

@Injectable()
export class MailboxesService {
  constructor(
    @InjectRepository(Mailbox)
    private readonly mailboxes: Repository<Mailbox>,
    private readonly config: ConfigService<AppEnv, true>,
  ) {}

  async create(body: CreateMailboxDto): Promise<MailboxDto> {
    const mailDomain = this.config.get('MAIL_DOMAIN', { infer: true }).trim();
    const domain = this.resolveDomain(body.domain, mailDomain);
    const ownerLabel =
      body.ownerLabel === undefined || body.ownerLabel.trim() === ''
        ? null
        : body.ownerLabel.trim();

    const localPart = body.localPart
      ? this.validateProvidedLocalPart(body.localPart)
      : await this.allocateGeneratedLocalPart(
          body.ownerLabel ?? body.ownerExternalId,
          domain,
        );

    if (body.localPart) {
      const taken = await this.mailboxes.existsBy({ domain, localPart });
      if (taken) {
        return throwMailboxConflict();
      }
    }

    const mailbox = this.mailboxes.create({
      id: randomUUID(),
      localPart,
      domain,
      address: buildMailboxAddress(localPart, domain),
      ownerExternalId: body.ownerExternalId.trim(),
      ownerLabel,
      archivedAt: null,
    });

    try {
      const saved = await this.mailboxes.save(mailbox);
      return mapMailboxToDto(saved);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        return throwMailboxConflict();
      }
      throw error;
    }
  }

  async list(query: ListMailboxesQueryDto): Promise<MailboxListDto> {
    const includeArchived = query.includeArchived === true;
    const where: FindOptionsWhere<Mailbox> = {};

    if (query.ownerExternalId) {
      where.ownerExternalId = query.ownerExternalId;
    }
    if (!includeArchived) {
      where.archivedAt = IsNull();
    }

    const rows = await this.mailboxes.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return { items: rows.map(mapMailboxToDto) };
  }

  async getById(id: string): Promise<MailboxDto> {
    const mailbox = await this.mailboxes.findOneBy({ id });
    if (!mailbox) {
      return throwMailboxNotFound();
    }
    return mapMailboxToDto(mailbox);
  }

  async archive(id: string): Promise<MailboxDto> {
    const mailbox = await this.mailboxes.findOneBy({ id });
    if (!mailbox) {
      return throwMailboxNotFound();
    }
    if (!mailbox.archivedAt) {
      mailbox.archivedAt = new Date();
      await this.mailboxes.save(mailbox);
    }
    return mapMailboxToDto(mailbox);
  }

  /**
   * SMTP inbound lookup: match a non-archived mailbox by full address
   * (case-insensitive). Does not create mailboxes.
   */
  async findActiveByAddress(address: string): Promise<MailboxDto | null> {
    const normalized = normalizeMailboxAddress(address);
    if (!normalized) {
      return null;
    }

    const mailbox = await this.mailboxes
      .createQueryBuilder('mailbox')
      .where('LOWER(mailbox.address) = :address', { address: normalized })
      .andWhere('mailbox.archivedAt IS NULL')
      .getOne();

    if (!mailbox) {
      return null;
    }
    return mapMailboxToDto(mailbox);
  }

  private resolveDomain(
    requested: string | undefined,
    mailDomain: string,
  ): string {
    if (requested === undefined || requested.trim() === '') {
      return mailDomain;
    }
    const normalized = requested.trim().toLowerCase();
    if (normalized !== mailDomain.toLowerCase()) {
      return throwInvalidDomain();
    }
    return mailDomain;
  }

  private validateProvidedLocalPart(raw: string): string {
    const localPart = normalizeLocalPart(raw);
    if (!isValidLocalPartFormat(localPart)) {
      return throwInvalidLocalPart(
        'localPart must be alphanumeric with optional . _ - separators',
      );
    }
    if (isHexOnlyLocalPart(localPart)) {
      return throwInvalidLocalPart(
        'localPart must not be a hex-only tempmail-style value',
      );
    }
    return localPart;
  }

  private async allocateGeneratedLocalPart(
    ownerHint: string,
    domain: string,
  ): Promise<string> {
    let base = slugifyOwnerHint(ownerHint);
    if (!isValidLocalPartFormat(base) || isHexOnlyLocalPart(base)) {
      base = MAILBOX_DEFAULT_LOCAL_PART_SLUG;
    }

    for (let suffix = 1; suffix <= 1000; suffix += 1) {
      const candidate = withNumericSuffix(base, suffix);
      if (!isValidLocalPartFormat(candidate) || isHexOnlyLocalPart(candidate)) {
        continue;
      }
      const taken = await this.mailboxes.existsBy({
        domain,
        localPart: candidate,
      });
      if (!taken) {
        return candidate;
      }
    }

    return throwMailboxConflict();
  }

  private isUniqueViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) {
      return false;
    }
    const driverError = error.driverError as { code?: string } | undefined;
    return driverError?.code === POSTGRES_UNIQUE_VIOLATION;
  }
}
