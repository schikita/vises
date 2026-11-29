import type { ItalyVmsAutomationSummary } from './italy-vms-automation.types';
import type { ItalyVmsRunPayload } from './italy-vms-run-payload.types';
import type { ItalyVmsRunStatus } from './italy-vms-run-status.types';

export type ItalyVmsCreateRunResponse = {
  id: string;
  status: ItalyVmsRunStatus;
  automation: ItalyVmsAutomationSummary;
};

export type ItalyVmsRunResponse = {
  id: string;
  status: ItalyVmsRunStatus;
  payload: ItalyVmsRunPayload;
  automation: ItalyVmsAutomationSummary | null;
  triggeredByUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ItalyVmsRunListItem = {
  id: string;
  status: ItalyVmsRunStatus;
  createdAt: string;
  automation: ItalyVmsAutomationSummary | null;
};

export type ItalyVmsRunListResponse = {
  items: ItalyVmsRunListItem[];
};
