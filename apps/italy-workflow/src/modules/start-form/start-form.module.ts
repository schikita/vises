import { Module } from '@nestjs/common';
import { StartFormController } from './start-form.controller';
import { StartFormService } from './start-form.service';

@Module({
  controllers: [StartFormController],
  providers: [StartFormService],
})
export class StartFormModule {}
