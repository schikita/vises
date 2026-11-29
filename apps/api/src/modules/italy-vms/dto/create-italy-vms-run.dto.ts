import { Type } from 'class-transformer';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsApplicantOutcomeDto } from './italy-vms-applicant-outcome.dto';
import { ItalyVmsPassportDto } from './italy-vms-passport.dto';
import { ItalyVmsResidenceDto } from './italy-vms-residence.dto';
import { ItalyVmsTripDataDto } from './italy-vms-trip-data.dto';

/** Italy start-form create body — mirrors italy-workflow StartFormRequestDto. */
export class CreateItalyVmsRunDto {
  @IsString()
  @IsNotEmpty()
  visaCenter!: string;

  @IsString()
  @IsNotEmpty()
  visaType!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  applicantCount!: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsPassportDto)
  passport!: ItalyVmsPassportDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsTripDataDto)
  tripData!: ItalyVmsTripDataDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsResidenceDto)
  residence!: ItalyVmsResidenceDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsApplicantOutcomeDto)
  applicantOutcome!: ItalyVmsApplicantOutcomeDto;
}
