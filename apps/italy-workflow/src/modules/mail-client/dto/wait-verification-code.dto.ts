import { IsNotEmpty, IsString } from 'class-validator';

export class WaitVerificationCodeDto {
  @IsString()
  @IsNotEmpty()
  mailboxId!: string;
}
