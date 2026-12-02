import { ITALY_VMS_SELECTORS } from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
  ITALY_VMS_TRIP_DATA_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_TRIP_DATA_FORM_TIMEOUT_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type {
  ItalyVmsKinshipDegree,
  ItalyVmsTripDataDateInput,
  ItalyVmsTripDataFilledDates,
  ItalyVmsTripDataInput,
} from '../types/italy-vms-workflow-trip-data.types';
import { fillDateField } from '../../italy-vms-fill/utils/fill-date-field.utils';
import {
  activateSelectOption,
  matchSelectOption,
  readSelectOptions,
} from '../../italy-vms-fill/utils/fill-select-field.utils';

const KINSHIP_SELECTORS = [
  ITALY_VMS_SELECTORS.kinship0,
  ITALY_VMS_SELECTORS.kinship1,
  ITALY_VMS_SELECTORS.kinship2,
  ITALY_VMS_SELECTORS.kinship3,
  ITALY_VMS_SELECTORS.kinship4,
] as const;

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

export const formatItalyVmsTripDataDate = (
  date: ItalyVmsTripDataDateInput,
): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}.${month}.${String(date.year)}`;
};

export const formatItalyVmsTripDataDateKeys = (
  date: ItalyVmsTripDataDateInput,
): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}${month}${String(date.year)}`;
};

const ensureTripDataDate = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  date: ItalyVmsTripDataDateInput,
): Promise<string> => {
  const expected = formatItalyVmsTripDataDate(date);
  const current = await readFieldValue(page, selector);
  if (current === expected) {
    return current;
  }
  await fillDateField(
    page.locator(selector),
    formatItalyVmsTripDataDateKeys(date),
  );
  return readFieldValue(page, selector);
};

const tripDataFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const nullaVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.firstEntryCountry),
  );
  if (nullaVisible) {
    return true;
  }
  return isLocatorVisible(page.locator(ITALY_VMS_SELECTORS.tripDataCurrent));
};

export const waitForItalyVmsTripDataForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_TRIP_DATA_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await tripDataFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return tripDataFormReady(page);
};

const tripDataMovedOn = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const nullaVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.firstEntryCountry),
  );
  if (!nullaVisible) {
    return true;
  }
  return isLocatorVisible(page.locator(ITALY_VMS_SELECTORS.residenceCurrent));
};

export const waitForItalyVmsTripDataAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_TRIP_DATA_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await tripDataMovedOn(page)) {
      return true;
    }
    await pause(page);
  }
  return tripDataMovedOn(page);
};

const kinshipSelector = (degree: ItalyVmsKinshipDegree): string =>
  KINSHIP_SELECTORS[degree];

export const fillItalyVmsTripData = async (
  page: ItalyVmsPatchrightPage,
  tripData: ItalyVmsTripDataInput,
): Promise<ItalyVmsTripDataFilledDates> => {
  const firstEntrySelect = page.locator(ITALY_VMS_SELECTORS.firstEntryCountry);
  const firstEntryOptions = await readSelectOptions(firstEntrySelect);
  const matchedFirstEntry = matchSelectOption(
    firstEntryOptions,
    tripData.firstEntryCountry,
    'firstEntryCountry',
  );
  await activateSelectOption(
    firstEntrySelect,
    firstEntryOptions,
    matchedFirstEntry,
  );

  const visaEntriesSelect = page.locator(ITALY_VMS_SELECTORS.visaEntries);
  const visaEntriesOptions = await readSelectOptions(visaEntriesSelect);
  const matchedVisaEntries = matchSelectOption(
    visaEntriesOptions,
    String(tripData.visaEntries),
    'visaEntries',
  );
  await activateSelectOption(
    visaEntriesSelect,
    visaEntriesOptions,
    matchedVisaEntries,
  );

  const appsDate = await ensureTripDataDate(
    page,
    ITALY_VMS_SELECTORS.tripStart,
    tripData.tripStart,
  );
  const appfDate = await ensureTripDataDate(
    page,
    ITALY_VMS_SELECTORS.tripEnd,
    tripData.tripEnd,
  );

  const fingerprintsSelector = tripData.fingerprintsLastFiveYears
    ? ITALY_VMS_SELECTORS.fingerprintsYes
    : ITALY_VMS_SELECTORS.fingerprintsNo;
  await page.locator(fingerprintsSelector).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });

  await page.locator(kinshipSelector(tripData.kinshipDegree)).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });

  return { appsDate, appfDate };
};
