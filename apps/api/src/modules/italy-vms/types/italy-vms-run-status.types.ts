import { ITALY_VMS_RUN_STATUS } from '../constants/italy-vms-run-status.constants';

export type ItalyVmsRunStatus =
  (typeof ITALY_VMS_RUN_STATUS)[keyof typeof ITALY_VMS_RUN_STATUS];
