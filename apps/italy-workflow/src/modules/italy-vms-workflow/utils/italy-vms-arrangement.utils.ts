import {
  ITALY_VMS_ARRANGE_ORDER_ACTION,
  ITALY_VMS_ARRANGE_ORDER_LABEL,
  ITALY_VMS_ARRANGEMENT_PERSON_MULTIPLE_MESSAGE,
  ITALY_VMS_ARRANGEMENT_PERSON_NOT_FOUND_MESSAGE,
  ITALY_VMS_ARRANGEMENT_PLACEHOLDER_VALUE,
  ITALY_VMS_ARRANGEMENT_PROXY_VALUE,
  ITALY_VMS_BACK_LABEL,
  ITALY_VMS_FORWARD_LABEL,
  ITALY_VMS_SELECTORS,
} from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_ARRANGEMENT_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_ARRANGEMENT_FORM_TIMEOUT_MS,
  ITALY_VMS_ARRANGEMENT_LIST_TIMEOUT_MS,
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
import type { ItalyVmsSelectOption } from '../types/italy-vms-workflow-result.types';
import {
  activateSelectOption,
  readSelectOptions,
} from '../../italy-vms-fill/utils/fill-select-field.utils';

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

const arrangeOrderButtonReady = async (
  button: ItalyVmsPatchrightLocator,
): Promise<boolean> => {
  try {
    if (!(await isLocatorVisible(button))) {
      return false;
    }
    const value =
      (await button.getAttribute('value', {
        timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
      })) ?? '';
    const onclick =
      (await button.getAttribute('onclick', {
        timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
      })) ?? '';
    if (
      value.includes(ITALY_VMS_BACK_LABEL) ||
      value.includes(ITALY_VMS_FORWARD_LABEL)
    ) {
      return false;
    }
    return (
      value.includes(ITALY_VMS_ARRANGE_ORDER_LABEL) &&
      onclick.includes(ITALY_VMS_ARRANGE_ORDER_ACTION)
    );
  } catch {
    return false;
  }
};

export const waitForItalyVmsArrangeOrderButton = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const button = page.locator(ITALY_VMS_SELECTORS.applicantsListButton);
  const deadline = Date.now() + ITALY_VMS_ARRANGEMENT_LIST_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await arrangeOrderButtonReady(button)) {
      return true;
    }
    await pause(page);
  }
  return arrangeOrderButtonReady(button);
};

export const openItalyVmsArrangeOrder = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  const button = page.locator(ITALY_VMS_SELECTORS.applicantsListButton);
  try {
    await button.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '';
    const navigated =
      message.includes('navigation') ||
      message.includes('detached') ||
      message.includes('Target closed') ||
      message.includes('Execution context was destroyed');
    if (!navigated) {
      throw error;
    }
  }
};

const arrangementFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.arrangementPersonSelect),
  );
};

export const waitForItalyVmsArrangementForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_ARRANGEMENT_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await arrangementFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return arrangementFormReady(page);
};

const formatArrangementBirthDate = (date: ItalyVmsPassportDateInput): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${String(date.year)}-${month}-${day}`;
};

const buildArrangementNamePrefix = (
  passport: ItalyVmsPassportInput,
): string => {
  const surnameRu = passport.surnameRu.trim();
  const givenNameRu = passport.givenNameRu.trim();
  return `${surnameRu} ${givenNameRu}`;
};

const buildArrangementFullLabel = (passport: ItalyVmsPassportInput): string => {
  return `${buildArrangementNamePrefix(passport)}, ${formatArrangementBirthDate(passport.birthDate)}`;
};

const arrangementCandidateOptions = (
  options: readonly ItalyVmsSelectOption[],
): ItalyVmsSelectOption[] =>
  options.filter((option): boolean => {
    if (option.value.trim() === '') {
      return false;
    }
    if (option.value === ITALY_VMS_ARRANGEMENT_PLACEHOLDER_VALUE) {
      return false;
    }
    if (option.value === ITALY_VMS_ARRANGEMENT_PROXY_VALUE) {
      return false;
    }
    return true;
  });

const arrangementNamePortion = (label: string): string => {
  const commaIndex = label.indexOf(',');
  if (commaIndex < 0) {
    return label.trim();
  }
  return label.slice(0, commaIndex).trim();
};

const matchArrangementPersonOption = (
  options: readonly ItalyVmsSelectOption[],
  passport: ItalyVmsPassportInput,
): ItalyVmsSelectOption | string => {
  const pool = arrangementCandidateOptions(options);
  const fullLabel = buildArrangementFullLabel(passport);
  const namePrefix = buildArrangementNamePrefix(passport);
  const fullMatches = pool.filter(
    (option): boolean => option.label === fullLabel,
  );
  if (fullMatches.length === 1) {
    const matched = fullMatches[0];
    if (matched !== undefined) {
      return matched;
    }
  }
  if (fullMatches.length > 1) {
    return ITALY_VMS_ARRANGEMENT_PERSON_MULTIPLE_MESSAGE;
  }
  const prefixMatches = pool.filter(
    (option): boolean => arrangementNamePortion(option.label) === namePrefix,
  );
  if (prefixMatches.length === 1) {
    const matched = prefixMatches[0];
    if (matched !== undefined) {
      return matched;
    }
  }
  if (prefixMatches.length > 1) {
    return ITALY_VMS_ARRANGEMENT_PERSON_MULTIPLE_MESSAGE;
  }
  return ITALY_VMS_ARRANGEMENT_PERSON_NOT_FOUND_MESSAGE;
};

export const selectItalyVmsArrangementPerson = async (
  page: ItalyVmsPatchrightPage,
  passport: ItalyVmsPassportInput,
): Promise<string | undefined> => {
  const select = page.locator(ITALY_VMS_SELECTORS.arrangementPersonSelect);
  const options = await readSelectOptions(select);
  const matched = matchArrangementPersonOption(options, passport);
  if (typeof matched === 'string') {
    return matched;
  }
  await activateSelectOption(select, options, matched);
  return undefined;
};

const arrangementAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.contractDataCurrent),
  );
};

export const waitForItalyVmsArrangementAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_ARRANGEMENT_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await arrangementAdvanced(page)) {
      return true;
    }
    await pause(page);
  }
  return arrangementAdvanced(page);
};
