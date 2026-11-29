import { Logger } from '@nestjs/common';
import {
  ITALY_VMS_CENTER_NOT_FOUND_MESSAGE,
  ITALY_VMS_CENTER_PLACEHOLDER_VALUE,
  ITALY_VMS_CITIZENSHIP_NOT_FOUND_MESSAGE,
  ITALY_VMS_FIRST_ENTRY_COUNTRY_NOT_FOUND_MESSAGE,
  ITALY_VMS_ISSUED_BY_NOT_FOUND_MESSAGE,
  ITALY_VMS_MULTIPLE_MATCHES_MESSAGE,
  ITALY_VMS_OTHER_CITIZENSHIP_NOT_FOUND_MESSAGE,
  ITALY_VMS_PROVINCE_NOT_FOUND_MESSAGE,
  ITALY_VMS_SELECTION_UNCHANGED_MESSAGE,
  ITALY_VMS_SELECTORS,
  ITALY_VMS_VISA_ENTRIES_NOT_FOUND_MESSAGE,
  ITALY_VMS_VISA_TYPE_NOT_FOUND_MESSAGE,
} from '../constants/start-form-selectors.constants';
import { ITALY_VMS_ACTION_TIMEOUT_MS, ITALY_VMS_KEY_DELAY_MS } from '../constants/start-form-timing.constants';
import type { ItalyVmsPatchrightLocator } from '../types/patchright-surface.types';
import type {
  ItalyVmsOptionMismatch,
  ItalyVmsSelectField,
  ItalyVmsSelectOption,
} from '../types/start-form-result.types';

const logger = new Logger('ItalyVmsInput');

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isSelectOption = (value: unknown): value is ItalyVmsSelectOption => {
  if (!isPlainRecord(value)) {
    return false;
  }
  return typeof value.value === 'string' && typeof value.label === 'string';
};

const isItalyVmsSelectField = (value: unknown): value is ItalyVmsSelectField =>
  value === 'visaCenter' ||
  value === 'visaType' ||
  value === 'citizenship' ||
  value === 'otherCitizenship' ||
  value === 'issuedBy' ||
  value === 'firstEntryCountry' ||
  value === 'visaEntries' ||
  value === 'province';

export const isItalyVmsOptionMismatch = (
  value: unknown,
): value is ItalyVmsOptionMismatch => {
  if (!isPlainRecord(value)) {
    return false;
  }
  if (value.kind !== 'italy-vms-option-mismatch') {
    return false;
  }
  if (!isItalyVmsSelectField(value.field)) {
    return false;
  }
  if (typeof value.message !== 'string') {
    return false;
  }
  if (!Array.isArray(value.availableOptions)) {
    return false;
  }
  return value.availableOptions.every((option: unknown): boolean =>
    isSelectOption(option),
  );
};

const normalizeLabel = (value: string): string => value.replace(/\s+/g, ' ').trim();

export const readSelectOptions = async (
  select: ItalyVmsPatchrightLocator,
): Promise<ItalyVmsSelectOption[]> => {
  const options = select.locator(ITALY_VMS_SELECTORS.option);
  const count = await options.count();
  const result: ItalyVmsSelectOption[] = [];
  for (let index = 0; index < count; index += 1) {
    const option = options.nth(index);
    const rawValue = await option.getAttribute('value', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const rawLabel = await option.textContent({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const label = normalizeLabel(rawLabel ?? '');
    const value = rawValue === null ? label : rawValue;
    result.push({ value, label });
  }
  return result;
};

const listedOptions = (
  options: readonly ItalyVmsSelectOption[],
): ItalyVmsSelectOption[] =>
  options.filter(
    (option): boolean =>
      option.value.trim() !== '' &&
      option.value !== ITALY_VMS_CENTER_PLACEHOLDER_VALUE,
  );

const selectableOptions = (
  options: readonly ItalyVmsSelectOption[],
  field: ItalyVmsSelectField,
): ItalyVmsSelectOption[] =>
  options.filter((option): boolean => {
    if (option.value.trim() === '') {
      return false;
    }
    if (
      field === 'visaCenter' &&
      option.value === ITALY_VMS_CENTER_PLACEHOLDER_VALUE
    ) {
      return false;
    }
    return true;
  });

const mismatchMessage = (
  field: ItalyVmsSelectField,
  matchCount: number,
): string => {
  if (matchCount > 1) {
    return ITALY_VMS_MULTIPLE_MATCHES_MESSAGE;
  }
  if (field === 'visaCenter') {
    return ITALY_VMS_CENTER_NOT_FOUND_MESSAGE;
  }
  if (field === 'citizenship') {
    return ITALY_VMS_CITIZENSHIP_NOT_FOUND_MESSAGE;
  }
  if (field === 'otherCitizenship') {
    return ITALY_VMS_OTHER_CITIZENSHIP_NOT_FOUND_MESSAGE;
  }
  if (field === 'issuedBy') {
    return ITALY_VMS_ISSUED_BY_NOT_FOUND_MESSAGE;
  }
  if (field === 'firstEntryCountry') {
    return ITALY_VMS_FIRST_ENTRY_COUNTRY_NOT_FOUND_MESSAGE;
  }
  if (field === 'visaEntries') {
    return ITALY_VMS_VISA_ENTRIES_NOT_FOUND_MESSAGE;
  }
  if (field === 'province') {
    return ITALY_VMS_PROVINCE_NOT_FOUND_MESSAGE;
  }
  return ITALY_VMS_VISA_TYPE_NOT_FOUND_MESSAGE;
};

export const matchSelectOption = (
  options: readonly ItalyVmsSelectOption[],
  query: string,
  field: ItalyVmsSelectField,
): ItalyVmsSelectOption => {
  const trimmed = query.trim();
  const pool = selectableOptions(options, field);
  const exact = pool.filter(
    (option): boolean => option.value === trimmed || option.label === trimmed,
  );
  const chosen =
    exact.length > 0
      ? exact
      : pool.filter(
          (option): boolean =>
            option.label.toLowerCase() === trimmed.toLowerCase(),
        );
  const matched = chosen[0];
  if (chosen.length !== 1 || matched === undefined) {
    const failure: ItalyVmsOptionMismatch = {
      kind: 'italy-vms-option-mismatch',
      field,
      message: mismatchMessage(field, chosen.length),
      availableOptions: listedOptions(options),
    };
    throw failure;
  }
  return matched;
};

const readInputValue = async (
  select: ItalyVmsPatchrightLocator,
): Promise<string> =>
  select.inputValue({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });

const pressSelectKey = async (
  select: ItalyVmsPatchrightLocator,
  key: 'ArrowUp' | 'ArrowDown' | 'Enter',
): Promise<void> => {
  await select.press(key, { timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
};

export const activateSelectOption = async (
  select: ItalyVmsPatchrightLocator,
  options: readonly ItalyVmsSelectOption[],
  matched: ItalyVmsSelectOption,
): Promise<void> => {
  const optionIndex = options.findIndex(
    (option): boolean =>
      option.value === matched.value && option.label === matched.label,
  );
  if (optionIndex < 0) {
    throw new Error(ITALY_VMS_SELECTION_UNCHANGED_MESSAGE);
  }

  await select.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  try {
    await select
      .locator(ITALY_VMS_SELECTORS.option)
      .nth(optionIndex)
      .click({ force: true, timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '';
    const optionNotClickable =
      message.includes('not visible') ||
      message.includes('outside of the viewport') ||
      message.includes('intercepts pointer events');
    if (!optionNotClickable) {
      throw error;
    }
  }

  const afterClick = await readInputValue(select);
  if (afterClick === matched.value) {
    return;
  }

  logger.log(`phase=select-keyboard-fallback value=${matched.value}`);
  try {
    await select.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch {
    // The native popup may already be closed. Keyboard still moves the value.
  }
  await select.focus({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  for (let step = 0; step < options.length; step += 1) {
    await pressSelectKey(select, 'ArrowUp');
  }

  let current = await readInputValue(select);
  if (current !== matched.value) {
    for (let step = 0; step < optionIndex; step += 1) {
      await pressSelectKey(select, 'ArrowDown');
      current = await readInputValue(select);
      if (current === matched.value) {
        break;
      }
    }
  }

  await pressSelectKey(select, 'Enter');
  const afterEnter = await readInputValue(select);
  if (afterEnter !== matched.value) {
    throw new Error(
      `${ITALY_VMS_SELECTION_UNCHANGED_MESSAGE} (value ${afterEnter})`,
    );
  }
};

export const typeIntoField = async (
  locator: ItalyVmsPatchrightLocator,
  text: string,
): Promise<void> => {
  await locator.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  await locator.pressSequentially(text, {
    delay: ITALY_VMS_KEY_DELAY_MS,
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
};
