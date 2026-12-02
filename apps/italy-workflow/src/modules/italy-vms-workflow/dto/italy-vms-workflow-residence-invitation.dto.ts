import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { ItalyVmsWorkflowPassportDateDto } from './italy-vms-workflow-passport-date.dto';

export class ItalyVmsWorkflowResidenceInvitationDto {
  @IsString()
  @IsNotEmpty()
  givenName: string;

  @IsString()
  @IsNotEmpty()
  surname: string;

  @ValidateNested()
  @Type(() => ItalyVmsWorkflowPassportDateDto)
  birthDate: ItalyVmsWorkflowPassportDateDto;

  @IsString()
  @IsNotEmpty()
  province: string;

  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  email: string;
}
