import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsPassportDateDto } from './italy-vms-passport-date.dto';

export class ItalyVmsTripDataDto {
  @IsString()
  @IsNotEmpty()
  firstEntryCountry!: string;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2])
  visaEntries!: 0 | 1 | 2;

  @ValidateNested()
  @Type(() => ItalyVmsPassportDateDto)
  tripStart!: ItalyVmsPassportDateDto;

  @ValidateNested()
  @Type(() => ItalyVmsPassportDateDto)
  tripEnd!: ItalyVmsPassportDateDto;

  @IsBoolean()
  fingerprintsLastFiveYears!: boolean;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2, 3, 4])
  kinshipDegree!: 0 | 1 | 2 | 3 | 4;
}
