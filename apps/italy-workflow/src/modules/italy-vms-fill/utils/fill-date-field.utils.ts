import { ITALY_VMS_FILL_ACTION_TIMEOUT_MS } from '../constants/italy-vms-fill-timing.constants';
import type { ItalyVmsFillLocator } from '../types/italy-vms-fill-locator.types';
import { fillTextField } from './fill-text-field.utils';

/**
 * Types date keys into a date input and dismisses the datepicker with Escape.
 * `dateKeys` is the raw key sequence (e.g. `31122024` or a special trip key).
 */
export const fillDateField = async (
  locator: ItalyVmsFillLocator,
  dateKeys: string,
): Promise<void> => {
  await fillTextField(locator, dateKeys);
  await locator.press('Escape', { timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS });
};
