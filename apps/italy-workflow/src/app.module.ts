import { Module } from '@nestjs/common';
import { AppConfigModule } from './modules/config/config.module';
import { HealthModule } from './modules/health/health.module';
import { MailClientModule } from './modules/mail-client/mail-client.module';
import { StartFormModule } from './modules/start-form/start-form.module';

@Module({
  imports: [AppConfigModule, HealthModule, MailClientModule, StartFormModule],
})
export class AppModule {}
