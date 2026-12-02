import { Module } from '@nestjs/common';
import { ItalyVmsWorkflowModule } from '../italy-vms-workflow/italy-vms-workflow.module';
import { WorkflowBusConsumerService } from './workflow-bus-consumer.service';

@Module({
  imports: [ItalyVmsWorkflowModule],
  providers: [WorkflowBusConsumerService],
})
export class MessagingModule {}
