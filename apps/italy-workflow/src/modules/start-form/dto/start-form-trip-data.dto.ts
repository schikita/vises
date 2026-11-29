import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { StartFormPassportDateDto } from './start-form-passport-date.dto';

export class StartFormTripDataDto {
  @IsString()
  @IsNotEmpty()
  firstEntryCountry: string;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2])
  visaEntries: 0 | 1 | 2;

  @ValidateNested()
  @Type(() => StartFormPassportDateDto)
  tripStart: StartFormPassportDateDto;

  @ValidateNested()
  @Type(() => StartFormPassportDateDto)
  tripEnd: StartFormPassportDateDto;

  @IsBoolean()
  fingerprintsLastFiveYears: boolean;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2, 3, 4])
  kinshipDegree: 0 | 1 | 2 | 3 | 4;
}
