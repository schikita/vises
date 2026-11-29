import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { Roles } from '../../shared/decorators/roles.decorator';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { User } from '../database/entities/user.entity';
import { CreateItalyVmsRunDto } from './dto/create-italy-vms-run.dto';
import { ItalyVmsService } from './italy-vms.service';
import type {
  ItalyVmsCreateRunResponse,
  ItalyVmsRunListResponse,
  ItalyVmsRunResponse,
} from './types/italy-vms-run-api.types';
import { clampItalyVmsRunsLimit } from './utils/clamp-italy-vms-runs-limit.utils';

/**
 * Staff Italy VMS run API under `/api/italy/...` (italy-api ITA-002).
 * JWT admin|superadmin|agent — same strength as BLS CRM controller.
 */
@Controller('italy')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin', 'agent')
export class ItalyVmsController {
  constructor(private readonly italyVms: ItalyVmsService) {}

  @Post('runs')
  @HttpCode(HttpStatus.CREATED)
  async createRun(
    @Body() body: CreateItalyVmsRunDto,
    @CurrentUser() user: User,
  ): Promise<ItalyVmsCreateRunResponse> {
    return this.italyVms.createRun(body, user.id);
  }

  @Get('runs')
  async listRuns(
    @Query('limit') limitRaw?: string,
  ): Promise<ItalyVmsRunListResponse> {
    const limit = clampItalyVmsRunsLimit(limitRaw);
    return this.italyVms.listRuns(limit);
  }

  @Get('runs/:id')
  async getRun(@Param('id') id: string): Promise<ItalyVmsRunResponse> {
    return this.italyVms.getRunById(id);
  }
}
