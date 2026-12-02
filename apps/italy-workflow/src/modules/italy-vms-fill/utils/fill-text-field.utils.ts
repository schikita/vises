import {
  ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
  ITALY_VMS_FILL_KEY_DELAY_MS,
} from '../constants/italy-vms-fill-timing.constants';
import type { ItalyVmsFillLocator } from '../types/italy-vms-fill-locator.types';

export const fillTextField = async (
  locator: ItalyVmsFillLocator,
  text: string,
): Promise<void> => {
  await locator.click({ timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS });
  await locator.pressSequentially(text, {
    delay: ITALY_VMS_FILL_KEY_DELAY_MS,
    timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
  });
};
