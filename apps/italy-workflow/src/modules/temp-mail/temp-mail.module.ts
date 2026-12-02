import { Module } from '@nestjs/common';
import { TempMailService } from './temp-mail.service';

@Module({
  providers: [TempMailService],
  exports: [TempMailService],
})
export class TempMailModule {}
