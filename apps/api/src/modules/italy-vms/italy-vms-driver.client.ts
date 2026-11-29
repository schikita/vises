import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import type { AppEnv } from '../config';
import {
  ITALY_VMS_DRIVER_START_FORM_PATH,
  ITALY_VMS_DRIVER_TIMEOUT_MS,
} from './constants/italy-vms.constants';
import type { CreateItalyVmsRunDto } from './dto/create-italy-vms-run.dto';
import type { ItalyVmsDriverCallResult } from './types/italy-vms-automation.types';
import {
  asItalyVmsAdvancedFlag,
  resolveItalyVmsDriverNetworkErrorMessage,
} from './utils/italy-vms-driver.utils';

/**
 * Outbound HTTP client for italy-workflow start-form (proxy6 HttpModule pattern).
 * Never logs email, phone, or passportNumber from the payload.
 */
@Injectable()
export class ItalyVmsDriverClient {
  private readonly logger = new Logger(ItalyVmsDriverClient.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService<AppEnv, true>,
  ) {}

  /** Trimmed base URL, or empty when driver should be skipped. */
  resolveBaseUrl(): string {
    return this.config.get('ITALY_VMS_SERVICE_URL', { infer: true }).trim();
  }

  async startForm(
    payload: CreateItalyVmsRunDto,
  ): Promise<ItalyVmsDriverCallResult> {
    const baseUrl = this.resolveBaseUrl().replace(/\/+$/, '');
    const url = `${baseUrl}${ITALY_VMS_DRIVER_START_FORM_PATH}`;

    try {
      const response = await firstValueFrom(
        this.http.request<unknown>({
          method: 'POST',
          url,
          data: payload,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: ITALY_VMS_DRIVER_TIMEOUT_MS,
          validateStatus: () => true,
          transitional: { clarifyTimeoutError: true },
        }),
      );
      this.logger.log(
        `Italy VMS driver HTTP status=${response.status} advanced=${
          asItalyVmsAdvancedFlag(response.data) ?? 'n/a'
        }`,
      );
      return {
        kind: 'http',
        status: response.status,
        body: response.data,
      };
    } catch (err) {
      const message = resolveItalyVmsDriverNetworkErrorMessage(err);
      this.logger.warn(`Italy VMS driver unreachable: ${message}`);
      return { kind: 'network_error', message };
    }
  }
}
