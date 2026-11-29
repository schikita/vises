import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ItalyVmsRun } from '../database/entities/italy-vms-run.entity';
import { User } from '../database/entities/user.entity';
import { ItalyVmsDriverClient } from './italy-vms-driver.client';
import { ItalyVmsController } from './italy-vms.controller';
import { ItalyVmsService } from './italy-vms.service';

/**
 * Italy VMS CRM façade: persist runs and optionally trigger italy-workflow over HTTP.
 */
@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([ItalyVmsRun, User]),
    AuthModule,
  ],
  controllers: [ItalyVmsController],
  providers: [ItalyVmsService, ItalyVmsDriverClient],
  exports: [ItalyVmsService],
})
export class ItalyVmsModule {}
