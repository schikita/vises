import { IsNotEmpty, IsString } from 'class-validator';

export class EnsureMailboxDto {
  @IsString()
  @IsNotEmpty()
  ownerExternalId!: string;
}
