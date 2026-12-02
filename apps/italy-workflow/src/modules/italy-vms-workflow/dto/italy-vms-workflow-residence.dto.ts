import { Type } from 'class-transformer';
import {
  IsDefined,
  IsIn,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ItalyVmsWorkflowResidenceHotelDto } from './italy-vms-workflow-residence-hotel.dto';
import { ItalyVmsWorkflowResidenceInvitationDto } from './italy-vms-workflow-residence-invitation.dto';

export class ItalyVmsWorkflowResidenceDto {
  @IsIn(['invitation', 'hotel'])
  hostType: 'invitation' | 'hotel';

  @ValidateIf(
    (residence: ItalyVmsWorkflowResidenceDto): boolean =>
      residence.hostType === 'invitation',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsWorkflowResidenceInvitationDto)
  invitation?: ItalyVmsWorkflowResidenceInvitationDto;

  @ValidateIf(
    (residence: ItalyVmsWorkflowResidenceDto): boolean =>
      residence.hostType === 'hotel',
  )
  @IsDefined()
  @ValidateNested()
  @Type(() => ItalyVmsWorkflowResidenceHotelDto)
  hotel?: ItalyVmsWorkflowResidenceHotelDto;
}
