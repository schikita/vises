/**
 * Lifecycle status literals for `italy_vms_runs.status` (italy-api plan data model).
 * Named constants only — no TypeScript enum.
 */
export const ITALY_VMS_RUN_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  AUTOMATION_UNREACHABLE: 'automation_unreachable',
  AUTOMATION_SKIPPED: 'automation_skipped',
} as const;
