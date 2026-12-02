import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ItalyVmsWorkflowRequestDto } from './dto/italy-vms-workflow-request.dto';
import type { ItalyVmsWorkflowResult } from './types/italy-vms-workflow-result.types';
import { ItalyVmsWorkflowService } from './italy-vms-workflow.service';

@Controller('italy-vms')
export class ItalyVmsWorkflowController {
  constructor(private readonly italyVmsWorkflowService: ItalyVmsWorkflowService) {}

  @Post('workflow')
  @HttpCode(200)
  runWorkflow(
    @Body() body: ItalyVmsWorkflowRequestDto,
  ): Promise<ItalyVmsWorkflowResult> {
    return this.italyVmsWorkflowService.runWorkflow(body);
  }
}
