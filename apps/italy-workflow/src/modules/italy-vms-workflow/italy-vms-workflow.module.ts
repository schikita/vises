import { Module } from '@nestjs/common';
import { ItalyVmsFillModule } from '../italy-vms-fill/italy-vms-fill.module';
import { TempMailModule } from '../temp-mail/temp-mail.module';
import { ItalyVmsWorkflowController } from './italy-vms-workflow.controller';
import { ItalyVmsWorkflowService } from './italy-vms-workflow.service';

@Module({
  imports: [TempMailModule, ItalyVmsFillModule],
  controllers: [ItalyVmsWorkflowController],
  providers: [ItalyVmsWorkflowService],
  exports: [ItalyVmsWorkflowService],
})
export class ItalyVmsWorkflowModule {}
