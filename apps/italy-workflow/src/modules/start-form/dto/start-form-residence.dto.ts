import { Type } from 'class-transformer';
import {
  IsDefined,
  IsIn,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { StartFormResidenceHotelDto } from './start-form-residence-hotel.dto';
import { StartFormResidenceInvitationDto } from './start-form-residence-invitation.dto';

export class StartFormResidenceDto {
  @IsIn(['invitation', 'hotel'])
  hostType: 'invitation' | 'hotel';

  @ValidateIf(
    (residence: StartFormResidenceDto): boolean =>
      residence.hostType === 'invitation',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormResidenceInvitationDto)
  invitation?: StartFormResidenceInvitationDto;

  @ValidateIf(
    (residence: StartFormResidenceDto): boolean =>
      residence.hostType === 'hotel',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => StartFormResidenceHotelDto)
  hotel?: StartFormResidenceHotelDto;
}
