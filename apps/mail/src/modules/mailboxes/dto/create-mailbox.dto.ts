import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Nest body for `POST /api/mailboxes`.
 * Mirrors `@vises/contracts` `MailboxCreateDto` (spec §4.3).
 */
export class CreateMailboxDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  ownerExternalId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  ownerLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  localPart?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  domain?: string;
}
