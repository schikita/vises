import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

/**
 * Nest query for `GET .../messages/:messageId` (spec §4.7).
 * `markRead` default false; when true, set `readAt` if null.
 */
export class GetMessageQueryDto {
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
  markRead?: boolean;
}
