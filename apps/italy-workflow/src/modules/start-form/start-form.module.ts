import { Module } from '@nestjs/common';
import { MailClientModule } from '../mail-client/mail-client.module';
import { StartFormController } from './start-form.controller';
import { StartFormService } from './start-form.service';

@Module({
  imports: [MailClientModule],
  controllers: [StartFormController],
  providers: [StartFormService],
})
export class StartFormModule {}
