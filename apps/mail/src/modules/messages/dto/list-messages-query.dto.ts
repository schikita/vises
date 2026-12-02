import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

/**
 * Nest query for `GET /api/mailboxes/:mailboxId/messages` (spec §4.6).
 * `unreadOnly` / `includeArchived` default to false when omitted.
 */
export class ListMessagesQueryDto {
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
  unreadOnly?: boolean;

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
