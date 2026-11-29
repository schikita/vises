import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { StartFormRequestDto } from './dto/start-form-request.dto';
import type { ItalyVmsStartFormResult } from './types/start-form-result.types';
import { StartFormService } from './start-form.service';

@Controller('italy-vms')
export class StartFormController {
  constructor(private readonly startFormService: StartFormService) {}

  @Post('start-form')
  @HttpCode(200)
  startForm(
    @Body() body: StartFormRequestDto,
  ): Promise<ItalyVmsStartFormResult> {
    return this.startFormService.startForm(body);
  }
}
