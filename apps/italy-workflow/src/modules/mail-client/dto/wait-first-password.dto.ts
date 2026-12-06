import { IsNotEmpty, IsString } from 'class-validator';

export class WaitFirstPasswordDto {
  @IsString()
  @IsNotEmpty()
  mailboxId!: string;
}
