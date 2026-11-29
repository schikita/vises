import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsPassportDateDto } from './italy-vms-passport-date.dto';

export class ItalyVmsPassportDto {
  @IsString()
  @IsNotEmpty()
  citizenship!: string;

  @IsOptional()
  @IsString()
  otherCitizenship?: string;

  @IsString()
  @IsNotEmpty()
  surnameRu!: string;

  @IsString()
  @IsNotEmpty()
  givenNameRu!: string;

  @IsOptional()
  @IsString()
  patronymicRu?: string;

  @ValidateNested()
  @Type(() => ItalyVmsPassportDateDto)
  birthDate!: ItalyVmsPassportDateDto;

  @IsIn(['male', 'female'])
  gender!: 'male' | 'female';

  @IsString()
  @IsNotEmpty()
  passportNumber!: string;

  @IsString()
  @IsNotEmpty()
  surnameEn!: string;

  @IsString()
  @IsNotEmpty()
  givenNameEn!: string;

  @ValidateNested()
  @Type(() => ItalyVmsPassportDateDto)
  issuedOn!: ItalyVmsPassportDateDto;

  @ValidateNested()
  @Type(() => ItalyVmsPassportDateDto)
  validUntil!: ItalyVmsPassportDateDto;

  @IsString()
  @IsNotEmpty()
  issuedBy!: string;

  @IsOptional()
  @IsBoolean()
  childInParentPassport?: boolean;

  @IsString()
  @IsNotEmpty()
  homeCity!: string;

  @IsString()
  @IsNotEmpty()
  homeAddress!: string;

  @IsString()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsString()
  @IsNotEmpty()
  occupation!: string;

  @IsOptional()
  @IsString()
  employerName?: string;

  @IsOptional()
  @IsString()
  employerPostal?: string;

  @IsOptional()
  @IsString()
  employerPhone?: string;

  @IsOptional()
  @IsString()
  employerEmail?: string;

  @IsOptional()
  @IsString()
  employerCity?: string;

  @IsOptional()
  @IsString()
  employerAddress?: string;

  @IsOptional()
  @IsString()
  additionalPurpose?: string;
}
