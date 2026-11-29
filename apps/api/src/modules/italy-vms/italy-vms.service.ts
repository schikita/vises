import { randomUUID } from 'node:crypto';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ItalyVmsRun } from '../database/entities/italy-vms-run.entity';
import { ITALY_VMS_RUN_STATUS } from './constants/italy-vms-run-status.constants';
import type { CreateItalyVmsRunDto } from './dto/create-italy-vms-run.dto';
import { ItalyVmsDriverClient } from './italy-vms-driver.client';
import type {
  ItalyVmsCreateRunResponse,
  ItalyVmsRunListResponse,
  ItalyVmsRunResponse,
} from './types/italy-vms-run-api.types';
import type { ItalyVmsAutomationSummary } from './types/italy-vms-automation.types';
import {
  mapItalyVmsDriverOutcome,
  toItalyVmsCreateRunResponse,
  toItalyVmsRunListItem,
  toItalyVmsRunResponse,
} from './utils/map-italy-vms-run.utils';

/**
 * Italy VMS CRM façade: persist → optional driver → update → return (straight-line).
 * Logs run id / status / driver HTTP status only — never email/phone/passportNumber.
 */
@Injectable()
export class ItalyVmsService {
  private readonly logger = new Logger(ItalyVmsService.name);

  constructor(
    @InjectRepository(ItalyVmsRun)
    private readonly runs: Repository<ItalyVmsRun>,
    private readonly driver: ItalyVmsDriverClient,
  ) {}

  async createRun(
    payload: CreateItalyVmsRunDto,
    triggeredByUserId: string | null,
  ): Promise<ItalyVmsCreateRunResponse> {
    const now = new Date();
    const run = this.runs.create({
      id: randomUUID(),
      status: ITALY_VMS_RUN_STATUS.PENDING,
      payloadJson: payload,
      automationJson: null,
      triggeredByUserId,
      createdAt: now,
      updatedAt: now,
    });
    await this.runs.save(run);
    this.logger.log(`Italy VMS run created id=${run.id} status=${run.status}`);

    const baseUrl = this.driver.resolveBaseUrl();
    if (!baseUrl) {
      const automation: ItalyVmsAutomationSummary = { attempted: false };
      run.status = ITALY_VMS_RUN_STATUS.AUTOMATION_SKIPPED;
      run.automationJson = automation;
      run.updatedAt = new Date();
      await this.runs.save(run);
      this.logger.log(
        `Italy VMS run id=${run.id} status=${run.status} driver skipped`,
      );
      return toItalyVmsCreateRunResponse(run);
    }

    run.status = ITALY_VMS_RUN_STATUS.RUNNING;
    run.updatedAt = new Date();
    await this.runs.save(run);

    const driverResult = await this.driver.startForm(payload);
    const mapped = mapItalyVmsDriverOutcome(driverResult);
    run.status = mapped.status;
    run.automationJson = mapped.automation;
    run.updatedAt = new Date();
    await this.runs.save(run);

    const driverHttpStatus =
      driverResult.kind === 'http' ? driverResult.status : undefined;
    this.logger.log(
      `Italy VMS run id=${run.id} status=${run.status} driverHttpStatus=${
        driverHttpStatus ?? 'n/a'
      } advanced=${mapped.automation.advanced ?? 'n/a'}`,
    );

    return toItalyVmsCreateRunResponse(run);
  }

  async getRunById(id: string): Promise<ItalyVmsRunResponse> {
    const run = await this.runs.findOne({ where: { id } });
    if (!run) {
      throw new NotFoundException(`Italy VMS run not found: ${id}`);
    }
    return toItalyVmsRunResponse(run);
  }

  async listRuns(limit: number): Promise<ItalyVmsRunListResponse> {
    const rows = await this.runs.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
    return {
      items: rows.map((row) => toItalyVmsRunListItem(row)),
    };
  }
}
