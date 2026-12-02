import { Type } from 'class-transformer';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsWorkflowApplicantOutcomeDto } from './italy-vms-workflow-applicant-outcome.dto';
import { ItalyVmsWorkflowPassportDto } from './italy-vms-workflow-passport.dto';
import { ItalyVmsWorkflowResidenceDto } from './italy-vms-workflow-residence.dto';
import { ItalyVmsWorkflowTripDataDto } from './italy-vms-workflow-trip-data.dto';

export class ItalyVmsWorkflowRequestDto {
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
  @Type(() => ItalyVmsWorkflowPassportDto)
  passport: ItalyVmsWorkflowPassportDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsWorkflowTripDataDto)
  tripData: ItalyVmsWorkflowTripDataDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsWorkflowResidenceDto)
  residence: ItalyVmsWorkflowResidenceDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsWorkflowApplicantOutcomeDto)
  applicantOutcome: ItalyVmsWorkflowApplicantOutcomeDto;
}
