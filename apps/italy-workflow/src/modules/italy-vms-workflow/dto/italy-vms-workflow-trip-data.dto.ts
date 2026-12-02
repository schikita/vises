import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsWorkflowPassportDateDto } from './italy-vms-workflow-passport-date.dto';

export class ItalyVmsWorkflowTripDataDto {
  @IsString()
  @IsNotEmpty()
  firstEntryCountry: string;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2])
  visaEntries: 0 | 1 | 2;

  @ValidateNested()
  @Type(() => ItalyVmsWorkflowPassportDateDto)
  tripStart: ItalyVmsWorkflowPassportDateDto;

  @ValidateNested()
  @Type(() => ItalyVmsWorkflowPassportDateDto)
  tripEnd: ItalyVmsWorkflowPassportDateDto;

  @IsBoolean()
  fingerprintsLastFiveYears: boolean;

  @Type(() => Number)
  @IsInt()
  @IsIn([0, 1, 2, 3, 4])
  kinshipDegree: 0 | 1 | 2 | 3 | 4;
}
