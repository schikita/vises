import type { ItalyVmsRun } from '../../database/entities/italy-vms-run.entity';
import { ITALY_VMS_RUN_STATUS } from '../constants/italy-vms-run-status.constants';
import type {
  ItalyVmsAutomationSummary,
  ItalyVmsDriverCallResult,
  ItalyVmsSelectOption,
} from '../types/italy-vms-automation.types';
import type {
  ItalyVmsCreateRunResponse,
  ItalyVmsRunListItem,
  ItalyVmsRunResponse,
} from '../types/italy-vms-run-api.types';
import type { ItalyVmsRunStatus } from '../types/italy-vms-run-status.types';

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const asStringArray = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const strings = value.filter((item): item is string => typeof item === 'string');
  return strings.length > 0 ? strings : undefined;
};

const asSelectOption = (value: unknown): ItalyVmsSelectOption | undefined => {
  const record = asRecord(value);
  if (!record) {
    return undefined;
  }
  if (typeof record.value !== 'string' || typeof record.label !== 'string') {
    return undefined;
  }
  return { value: record.value, label: record.label };
};

const asSelectOptionList = (
  value: unknown,
): ItalyVmsSelectOption[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const options = value
    .map((item) => asSelectOption(item))
    .filter((item): item is ItalyVmsSelectOption => item !== undefined);
  return options.length > 0 ? options : undefined;
};

export const toItalyVmsCreateRunResponse = (
  run: ItalyVmsRun,
): ItalyVmsCreateRunResponse => {
  return {
    id: run.id,
    status: run.status,
    automation: run.automationJson ?? { attempted: false },
  };
};

export const toItalyVmsRunResponse = (run: ItalyVmsRun): ItalyVmsRunResponse => {
  return {
    id: run.id,
    status: run.status,
    payload: run.payloadJson,
    automation: run.automationJson,
    triggeredByUserId: run.triggeredByUserId,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt.toISOString(),
  };
};

export const toItalyVmsRunListItem = (run: ItalyVmsRun): ItalyVmsRunListItem => {
  return {
    id: run.id,
    status: run.status,
    createdAt: run.createdAt.toISOString(),
    automation: run.automationJson,
  };
};

/**
 * Map driver HTTP/network outcome to run status + automation summary (plan §Driver call).
 */
export const mapItalyVmsDriverOutcome = (
  result: ItalyVmsDriverCallResult,
): { status: ItalyVmsRunStatus; automation: ItalyVmsAutomationSummary } => {
  if (result.kind === 'network_error') {
    return {
      status: ITALY_VMS_RUN_STATUS.AUTOMATION_UNREACHABLE,
      automation: {
        attempted: true,
        errorMessage: result.message,
      },
    };
  }

  const body = asRecord(result.body);
  const advanced =
    body && typeof body.advanced === 'boolean' ? body.advanced : undefined;
  const validationErrors = body
    ? asStringArray(body.validationErrors)
    : undefined;
  const selectedCenter = body ? asSelectOption(body.selectedCenter) : undefined;
  const selectedVisaType = body
    ? asSelectOption(body.selectedVisaType)
    : undefined;
  const mailboxAddress =
    body && typeof body.mailboxAddress === 'string'
      ? body.mailboxAddress
      : undefined;

  const mismatchField =
    body && typeof body.field === 'string' ? body.field : undefined;
  const availableOptions = body
    ? asSelectOptionList(body.availableOptions)
    : undefined;
  const errorMessage =
    body && typeof body.message === 'string' ? body.message : undefined;

  const automation: ItalyVmsAutomationSummary = {
    attempted: true,
    driverHttpStatus: result.status,
    ...(advanced !== undefined ? { advanced } : {}),
    ...(validationErrors ? { validationErrors } : {}),
    ...(selectedCenter ? { selectedCenter } : {}),
    ...(selectedVisaType ? { selectedVisaType } : {}),
    ...(mailboxAddress !== undefined ? { mailboxAddress } : {}),
    ...(mismatchField ? { mismatchField } : {}),
    ...(availableOptions ? { availableOptions } : {}),
    ...(errorMessage ? { errorMessage } : {}),
  };

  if (result.status === 200 && advanced === true) {
    return { status: ITALY_VMS_RUN_STATUS.SUCCEEDED, automation };
  }

  if (result.status === 200 && advanced === false) {
    return { status: ITALY_VMS_RUN_STATUS.FAILED, automation };
  }

  return { status: ITALY_VMS_RUN_STATUS.FAILED, automation };
};
