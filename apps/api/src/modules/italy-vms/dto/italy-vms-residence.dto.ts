import { Type } from 'class-transformer';
import {
  IsDefined,
  IsIn,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsResidenceHotelDto } from './italy-vms-residence-hotel.dto';
import { ItalyVmsResidenceInvitationDto } from './italy-vms-residence-invitation.dto';

export class ItalyVmsResidenceDto {
  @IsIn(['invitation', 'hotel'])
  hostType!: 'invitation' | 'hotel';

  @ValidateIf(
    (residence: ItalyVmsResidenceDto): boolean =>
      residence.hostType === 'invitation',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsResidenceInvitationDto)
  invitation?: ItalyVmsResidenceInvitationDto;

  @ValidateIf(
    (residence: ItalyVmsResidenceDto): boolean =>
      residence.hostType === 'hotel',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsResidenceHotelDto)
  hotel?: ItalyVmsResidenceHotelDto;
}
