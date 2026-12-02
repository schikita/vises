import {
  ITALY_VMS_CONTRACT_DATA_DATE_MESSAGE,
  ITALY_VMS_SELECTORS,
} from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_CONTRACT_DATA_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_CONTRACT_DATA_FORM_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type {
  ItalyVmsPassportDateInput,
  ItalyVmsPassportInput,
} from '../types/italy-vms-workflow-passport.types';
import { fillDateField } from '../../italy-vms-fill/utils/fill-date-field.utils';
import { fillTextField } from '../../italy-vms-fill/utils/fill-text-field.utils';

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

export const formatItalyVmsContractDataDate = (
  date: ItalyVmsPassportDateInput,
): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}.${month}.${String(date.year)}`;
};

export const formatItalyVmsContractDataDateKeys = (
  date: ItalyVmsPassportDateInput,
): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}${month}${String(date.year)}`;
};

const ensureContractDataIssuedOn = async (
  page: ItalyVmsPatchrightPage,
  date: ItalyVmsPassportDateInput,
): Promise<string> => {
  const expected = formatItalyVmsContractDataDate(date);
  const current = await readFieldValue(
    page,
    ITALY_VMS_SELECTORS.contractIssuedOn,
  );
  if (current === expected) {
    return current;
  }
  await fillDateField(
    page.locator(ITALY_VMS_SELECTORS.contractIssuedOn),
    formatItalyVmsContractDataDateKeys(date),
  );
  return readFieldValue(page, ITALY_VMS_SELECTORS.contractIssuedOn);
};

const contractDataFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const passnumVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.contractPassportNumber),
  );
  if (passnumVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.contractDataCurrent),
  );
};

export const waitForItalyVmsContractDataForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_CONTRACT_DATA_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await contractDataFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return contractDataFormReady(page);
};

export const fillItalyVmsContractData = async (
  page: ItalyVmsPatchrightPage,
  passport: ItalyVmsPassportInput,
): Promise<string | undefined> => {
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.contractPassportNumber),
    passport.passportNumber,
  );

  const issuedOnValue = await ensureContractDataIssuedOn(
    page,
    passport.issuedOn,
  );
  const expectedIssuedOn = formatItalyVmsContractDataDate(passport.issuedOn);
  if (issuedOnValue !== expectedIssuedOn) {
    return ITALY_VMS_CONTRACT_DATA_DATE_MESSAGE;
  }

  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.contractIssuedBy),
    passport.issuedBy,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.contractHomeAddress),
    passport.homeAddress,
  );
  return undefined;
};

const contractDataAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.appointmentDateCurrent),
  );
};

export const waitForItalyVmsContractDataAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_CONTRACT_DATA_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await contractDataAdvanced(page)) {
      return true;
    }
    await pause(page);
  }
  return contractDataAdvanced(page);
};
