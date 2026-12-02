import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Nest query for `GET /api/mailboxes` (spec §4.4).
 * `includeArchived` defaults to false when omitted.
 */
export class ListMailboxesQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ownerExternalId?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }): boolean | unknown => {
    if (value === undefined || value === null || value === '') {
      return false;
    }
    if (value === true || value === 'true' || value === '1') {
      return true;
    }
    if (value === false || value === 'false' || value === '0') {
      return false;
    }
    return value;
  })
  @IsBoolean()
  includeArchived?: boolean;
}
