import { ITALY_VMS_FILL_SELECTION_UNCHANGED_MESSAGE } from '../../italy-vms-fill/constants/italy-vms-fill-select.constants';
import { fillDatepickerField } from '../../italy-vms-fill/utils/fill-datepicker-field.utils';
import {
  activateSelectOption,
  matchSelectOption,
  readSelectOptions,
} from '../../italy-vms-fill/utils/fill-select-field.utils';
import { fillTextField } from '../../italy-vms-fill/utils/fill-text-field.utils';
import {
  ITALY_VMS_BACK_LABEL,
  ITALY_VMS_FORWARD_LABEL,
  ITALY_VMS_NEXT_APPLICANT_ACTION,
  ITALY_VMS_NEXT_APPLICANT_LABEL,
  ITALY_VMS_OCCUPATION_HINT_VALUES,
  ITALY_VMS_OTHER_CITIZENSHIP_SELECT_ALL,
  ITALY_VMS_SELECTORS,
} from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_APPLICANTS_LIST_TIMEOUT_MS,
  ITALY_VMS_OCCUPATION_TIMEOUT_MS,
  ITALY_VMS_PASSPORT_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_PASSPORT_FORM_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type { ItalyVmsSelectField } from '../types/italy-vms-workflow-result.types';
import type {
  ItalyVmsPassportDateInput,
  ItalyVmsPassportFilledDates,
  ItalyVmsPassportInput,
} from '../types/italy-vms-workflow-passport.types';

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

const clickOtherCitizenship = async (
  page: ItalyVmsPatchrightPage,
  query: string,
): Promise<void> => {
  const select = page.locator(ITALY_VMS_SELECTORS.otherCitizenship);
  const options = await readSelectOptions(select);
  const matched = matchSelectOption(options, query, 'otherCitizenship');
  const parent = page.locator(ITALY_VMS_SELECTORS.otherCitizenshipParent);
  await parent.locator(ITALY_VMS_SELECTORS.otherCitizenshipChoice).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
  const boxes = parent.locator(ITALY_VMS_SELECTORS.otherCitizenshipCheckbox);
  const count = await boxes.count();
  for (let index = 0; index < count; index += 1) {
    const box = boxes.nth(index);
    const dataName = await box.getAttribute('data-name', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    if (dataName === ITALY_VMS_OTHER_CITIZENSHIP_SELECT_ALL) {
      continue;
    }
    const value = await box.getAttribute('value', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    if (value !== matched.value) {
      continue;
    }
    await box.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
    const checked = await box.isChecked({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    if (!checked) {
      throw new Error(ITALY_VMS_FILL_SELECTION_UNCHANGED_MESSAGE);
    }
    return;
  }
  throw new Error(ITALY_VMS_FILL_SELECTION_UNCHANGED_MESSAGE);
};

const chooseSingleOption = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  query: string,
  field: ItalyVmsSelectField,
): Promise<void> => {
  const select = page.locator(selector);
  const options = await readSelectOptions(select);
  const matched = matchSelectOption(options, query, field);
  await activateSelectOption(select, options, matched);
};

const readDateValue = async (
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

export const formatItalyVmsPassportDate = (
  date: ItalyVmsPassportDateInput,
): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}.${month}.${String(date.year)}`;
};

export const fillItalyVmsPassport = async (
  page: ItalyVmsPatchrightPage,
  passport: ItalyVmsPassportInput,
): Promise<ItalyVmsPassportFilledDates> => {
  await chooseSingleOption(
    page,
    ITALY_VMS_SELECTORS.citizenship,
    passport.citizenship,
    'citizenship',
  );

  const otherCitizenship = passport.otherCitizenship ?? '';
  if (otherCitizenship.trim() !== '') {
    await clickOtherCitizenship(page, otherCitizenship);
  }

  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.surnameRu),
    passport.surnameRu,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.givenNameRu),
    passport.givenNameRu,
  );

  const patronymicRu = passport.patronymicRu ?? '';
  if (patronymicRu.trim() === '') {
    await page.locator(ITALY_VMS_SELECTORS.noPatronymic).click({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
  } else {
    await fillTextField(
      page.locator(ITALY_VMS_SELECTORS.patronymicRu),
      patronymicRu,
    );
  }

  await fillDatepickerField(
    page,
    ITALY_VMS_SELECTORS.birthDate,
    passport.birthDate,
  );

  const genderSelector =
    passport.gender === 'male'
      ? ITALY_VMS_SELECTORS.genderMale
      : ITALY_VMS_SELECTORS.genderFemale;
  await page.locator(genderSelector).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });

  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.passportNumber),
    passport.passportNumber,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.surnameEn),
    passport.surnameEn,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.givenNameEn),
    passport.givenNameEn,
  );
  await fillDatepickerField(
    page,
    ITALY_VMS_SELECTORS.issuedOn,
    passport.issuedOn,
  );
  await fillDatepickerField(
    page,
    ITALY_VMS_SELECTORS.validUntil,
    passport.validUntil,
  );
  await chooseSingleOption(
    page,
    ITALY_VMS_SELECTORS.issuedBy,
    passport.issuedBy,
    'issuedBy',
  );

  if (passport.childInParentPassport === true) {
    await page.locator(ITALY_VMS_SELECTORS.childInParentPassport).click({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
  }

  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.homeCity),
    passport.homeCity,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.homeAddress),
    passport.homeAddress,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.applicantEmail),
    passport.email,
  );

  const phone = passport.phone.startsWith('+')
    ? passport.phone.slice(1)
    : passport.phone;
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.applicantPhone),
    phone,
  );

  return {
    birthdate: await readDateValue(page, ITALY_VMS_SELECTORS.birthDate),
    passdate: await readDateValue(page, ITALY_VMS_SELECTORS.issuedOn),
    passtill: await readDateValue(page, ITALY_VMS_SELECTORS.validUntil),
  };
};

const applicantsListButtonReady = async (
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
      value.includes(ITALY_VMS_NEXT_APPLICANT_LABEL) &&
      onclick.includes(ITALY_VMS_NEXT_APPLICANT_ACTION)
    );
  } catch {
    return false;
  }
};

export const openItalyVmsNextApplicant = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const button = page.locator(ITALY_VMS_SELECTORS.applicantsListButton);
  const deadline = Date.now() + ITALY_VMS_APPLICANTS_LIST_TIMEOUT_MS;
  let ready = false;
  while (Date.now() < deadline) {
    ready = await applicantsListButtonReady(button);
    if (ready) {
      break;
    }
    await pause(page);
  }
  if (!ready) {
    ready = await applicantsListButtonReady(button);
  }
  if (!ready) {
    return false;
  }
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
  return true;
};

export const waitForItalyVmsPassportForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const field = page.locator(ITALY_VMS_SELECTORS.surnameRu);
  const deadline = Date.now() + ITALY_VMS_PASSPORT_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await isLocatorVisible(field)) {
      return true;
    }
    await pause(page);
  }
  return isLocatorVisible(field);
};

const passportMovedOn = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const surnameVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.surnameRu),
  );
  if (!surnameVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.additionalDataCurrent),
  );
};

export const waitForItalyVmsPassportAdvanced = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_PASSPORT_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await passportMovedOn(page)) {
      return true;
    }
    await pause(page);
  }
  return passportMovedOn(page);
};

export const resolveItalyVmsOccupation = (occupation: string): string => {
  const trimmed = occupation.trim();
  const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
  if (
    normalized === 'pensionato' ||
    normalized === 'pensioner' ||
    normalized === 'пенсионер' ||
    normalized === 'пенсионерка'
  ) {
    return ITALY_VMS_OCCUPATION_HINT_VALUES.pensioner;
  }
  if (
    normalized === 'casalinga' ||
    normalized === 'housewife' ||
    normalized === 'домохозяйка'
  ) {
    return ITALY_VMS_OCCUPATION_HINT_VALUES.housewife;
  }
  if (
    normalized === 'disoccupato' ||
    normalized === 'unemployed' ||
    normalized === 'безработный' ||
    normalized === 'безработная' ||
    normalized === 'preschool' ||
    normalized === 'дошкольник' ||
    normalized === 'дошкольница' ||
    normalized === 'ребёнок дошкольного возраста' ||
    normalized === 'ребенок дошкольного возраста'
  ) {
    return ITALY_VMS_OCCUPATION_HINT_VALUES.unemployedOrPreschool;
  }
  return trimmed;
};

export const waitForItalyVmsOccupationField = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const field = page.locator(ITALY_VMS_SELECTORS.occupation);
  const deadline = Date.now() + ITALY_VMS_OCCUPATION_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await isLocatorVisible(field)) {
      return true;
    }
    await pause(page);
  }
  return isLocatorVisible(field);
};

export const fillItalyVmsOccupation = async (
  page: ItalyVmsPatchrightPage,
  occupation: string,
): Promise<void> => {
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.occupation),
    resolveItalyVmsOccupation(occupation),
  );
};

const typeOptionalField = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  value: string | undefined,
): Promise<void> => {
  const text = value ?? '';
  if (text.trim() === '') {
    return;
  }
  await fillTextField(page.locator(selector), text);
};

export const fillItalyVmsEmployer = async (
  page: ItalyVmsPatchrightPage,
  passport: ItalyVmsPassportInput,
): Promise<void> => {
  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.employerName,
    passport.employerName,
  );
  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.employerPostal,
    passport.employerPostal,
  );

  const employerPhone = passport.employerPhone ?? '';
  if (employerPhone.trim() !== '') {
    const phone = employerPhone.startsWith('+')
      ? employerPhone.slice(1)
      : employerPhone;
    await fillTextField(page.locator(ITALY_VMS_SELECTORS.employerPhone), phone);
  }

  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.employerEmail,
    passport.employerEmail,
  );
  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.employerCity,
    passport.employerCity,
  );
  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.employerAddress,
    passport.employerAddress,
  );
  await typeOptionalField(
    page,
    ITALY_VMS_SELECTORS.additionalPurpose,
    passport.additionalPurpose,
  );
};
