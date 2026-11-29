import { Module } from '@nestjs/common';
import { AppConfigModule } from './modules/config/config.module';
import { HealthModule } from './modules/health/health.module';
import { StartFormModule } from './modules/start-form/start-form.module';

@Module({
  imports: [AppConfigModule, HealthModule, StartFormModule],
})
export class AppModule {}
