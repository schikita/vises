import { Type } from 'class-transformer';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { StartFormApplicantOutcomeDto } from './start-form-applicant-outcome.dto';
import { StartFormPassportDto } from './start-form-passport.dto';
import { StartFormResidenceDto } from './start-form-residence.dto';
import { StartFormTripDataDto } from './start-form-trip-data.dto';

export class StartFormRequestDto {
  @IsString()
  @IsNotEmpty()
  visaCenter: string;

  @IsString()
  @IsNotEmpty()
  visaType: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  applicantCount: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormPassportDto)
  passport: StartFormPassportDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormTripDataDto)
  tripData: StartFormTripDataDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormResidenceDto)
  residence: StartFormResidenceDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormApplicantOutcomeDto)
  applicantOutcome: StartFormApplicantOutcomeDto;
}
