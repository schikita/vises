import { Logger } from '@nestjs/common';
import {
  ITALY_VMS_SELECTORS,
  ITALY_VMS_TRIP_DATE_KEYS,
} from '../constants/start-form-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
  ITALY_VMS_TRIP_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_TRIP_DATES_TIMEOUT_MS,
} from '../constants/start-form-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import { typeIntoField } from './italy-vms-input.utils';

const logger = new Logger('ItalyVmsStartForm');

const pause = async (page: ItalyVmsPatchrightPage): Promise<void> => {
  await page.waitForTimeout(ITALY_VMS_POLL_INTERVAL_MS);
};

const isLocatorVisible = async (
  locator: ItalyVmsPatchrightLocator,
): Promise<boolean> => {
  try {
    const count = await locator.count();
    if (count < 1) {
      return false;
    }
    return await locator.isVisible();
  } catch {
    return false;
  }
};

const readFieldValue = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
): Promise<string> => {
  try {
    const value = await page.locator(selector).inputValue({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    return value.trim();
  } catch {
    return '';
  }
};

export const fillItalyVmsTripDate = async (
  page: ItalyVmsPatchrightPage,
  fieldSelector: string,
): Promise<string> => {
  const field = page.locator(fieldSelector);
  logger.log(`phase=trip-date-type field=${fieldSelector}`);
  await typeIntoField(field, ITALY_VMS_TRIP_DATE_KEYS);
  await field.press('Escape', { timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  return readFieldValue(page, fieldSelector);
};

const tripDateFieldsReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const emailVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.checkEmailCode),
  );
  if (emailVisible) {
    return false;
  }
  const startVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.startDate),
  );
  const endVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.endDate),
  );
  return startVisible && endVisible;
};

export const waitForItalyVmsTripDateFields = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_TRIP_DATES_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await tripDateFieldsReady(page)) {
      return true;
    }
    await pause(page);
  }
  return tripDateFieldsReady(page);
};

const tripDatesMovedOn = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const startVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.startDate),
  );
  const endVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.endDate),
  );
  if (!startVisible && !endVisible) {
    return true;
  }
  const appListVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.appList),
  );
  if (appListVisible) {
    return true;
  }
  return isLocatorVisible(page.locator(ITALY_VMS_SELECTORS.applicantList));
};

export const waitForItalyVmsTripDatesAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_TRIP_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await tripDatesMovedOn(page)) {
      return true;
    }
    await pause(page);
  }
  return tripDatesMovedOn(page);
};
