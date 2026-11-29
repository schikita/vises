import {
  ITALY_VMS_RUNS_DEFAULT_LIMIT,
  ITALY_VMS_RUNS_MAX_LIMIT,
} from '../constants/italy-vms.constants';

/**
 * Parse optional `limit` query and clamp to list bounds.
 * Invalid / missing → default 50; max 100.
 */
export const clampItalyVmsRunsLimit = (raw: string | undefined): number => {
  if (raw === undefined || raw.trim() === '') {
    return ITALY_VMS_RUNS_DEFAULT_LIMIT;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return ITALY_VMS_RUNS_DEFAULT_LIMIT;
  }
  return Math.min(Math.floor(parsed), ITALY_VMS_RUNS_MAX_LIMIT);
};
