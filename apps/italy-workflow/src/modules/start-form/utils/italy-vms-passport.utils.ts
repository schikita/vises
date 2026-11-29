import {
  ITALY_VMS_BACK_LABEL,
  ITALY_VMS_DATEPICKER_MONTH_LABELS,
  ITALY_VMS_DATEPICKER_OTHER_MONTH_CLASS,
  ITALY_VMS_FORWARD_LABEL,
  ITALY_VMS_NEXT_APPLICANT_ACTION,
  ITALY_VMS_NEXT_APPLICANT_LABEL,
  ITALY_VMS_OCCUPATION_HINT_VALUES,
  ITALY_VMS_OTHER_CITIZENSHIP_SELECT_ALL,
  ITALY_VMS_SELECTION_UNCHANGED_MESSAGE,
  ITALY_VMS_SELECTORS,
} from '../constants/start-form-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_APPLICANTS_LIST_TIMEOUT_MS,
  ITALY_VMS_OCCUPATION_TIMEOUT_MS,
  ITALY_VMS_PASSPORT_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_PASSPORT_FORM_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
} from '../constants/start-form-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type { ItalyVmsSelectField } from '../types/start-form-result.types';
import type {
  ItalyVmsPassportDateInput,
  ItalyVmsPassportFilledDates,
  ItalyVmsPassportInput,
} from '../types/start-form-passport.types';
import {
  activateSelectOption,
  matchSelectOption,
  readSelectOptions,
  typeIntoField,
} from './italy-vms-input.utils';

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

const passportDatepickerError = (
  fieldSelector: string,
  control: string,
  title: string,
): Error => {
  if (title === '') {
    return new Error(
      `Passport datepicker ${control} missing for ${fieldSelector}`,
    );
  }
  return new Error(
    `Passport datepicker ${control} missing for ${fieldSelector}; title=${title}`,
  );
};

const readDatepickerTitle = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  try {
    const text = await page
      .locator(ITALY_VMS_SELECTORS.datePickerTitle)
      .textContent({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
    return (text ?? '').replace(/\s+/g, ' ').trim();
  } catch {
    return '';
  }
};

const clickDatepickerControl = async (
  locator: ItalyVmsPatchrightLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  try {
    await locator.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch {
    throw passportDatepickerError(fieldSelector, control, title);
  }
};

const clickDatepickerOption = async (
  locator: ItalyVmsPatchrightLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  try {
    await locator.click({
      force: true,
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
  } catch {
    throw passportDatepickerError(fieldSelector, control, title);
  }
};

const findDatepickerOption = async (
  select: ItalyVmsPatchrightLocator,
  valueText: string,
  labels: readonly string[],
): Promise<ItalyVmsPatchrightLocator | undefined> => {
  const options = select.locator(ITALY_VMS_SELECTORS.option);
  const count = await options.count();
  let labelMatch: ItalyVmsPatchrightLocator | undefined;
  for (let index = 0; index < count; index += 1) {
    const option = options.nth(index);
    const rawValue = await option.getAttribute('value', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const rawLabel = await option.textContent({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const value = (rawValue ?? '').trim();
    const label = (rawLabel ?? '').replace(/\s+/g, ' ').trim();
    if (valueText !== '' && value === valueText) {
      return option;
    }
    const labelMatched = labels.some(
      (candidate): boolean => candidate.toLowerCase() === label.toLowerCase(),
    );
    if (labelMatched && labelMatch === undefined) {
      labelMatch = option;
    }
  }
  return labelMatch;
};

const chooseDatepickerOption = async (
  select: ItalyVmsPatchrightLocator,
  option: ItalyVmsPatchrightLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  const optionValue = (
    (await option.getAttribute('value', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    })) ?? ''
  ).trim();
  const optionLabel = (
    (await option.textContent({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS })) ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim();
  await clickDatepickerControl(select, fieldSelector, control, title);
  await clickDatepickerOption(option, fieldSelector, control, title);
  let selected = '';
  try {
    selected = (
      await select.inputValue({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS })
    ).trim();
  } catch {
    throw passportDatepickerError(fieldSelector, control, title);
  }
  const expected = optionValue !== '' ? optionValue : optionLabel;
  if (selected !== expected) {
    throw passportDatepickerError(fieldSelector, control, title);
  }
};

const clickPassportDate = async (
  page: ItalyVmsPatchrightPage,
  fieldSelector: string,
  date: ItalyVmsPassportDateInput,
): Promise<void> => {
  const field = page.locator(fieldSelector);
  const popup = page.locator(ITALY_VMS_SELECTORS.datePicker);
  try {
    await field.click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch {
    throw new Error(`Passport datepicker did not open for ${fieldSelector}`);
  }
  await pause(page);
  let popupVisible = await isLocatorVisible(popup);
  if (!popupVisible) {
    const trigger = page.locator(
      `${fieldSelector} + ${ITALY_VMS_SELECTORS.datePickerTrigger}`,
    );
    if (await isLocatorVisible(trigger)) {
      await clickDatepickerControl(
        trigger,
        fieldSelector,
        'trigger',
        await readDatepickerTitle(page),
      );
      await pause(page);
    }
    popupVisible = await isLocatorVisible(popup);
  }
  if (!popupVisible) {
    throw new Error(`Passport datepicker did not open for ${fieldSelector}`);
  }

  const yearSelect = page.locator(ITALY_VMS_SELECTORS.datePickerYear);
  let yearVisible = await isLocatorVisible(yearSelect);
  if (!yearVisible) {
    const title = page.locator(ITALY_VMS_SELECTORS.datePickerTitle);
    if (await isLocatorVisible(title)) {
      await clickDatepickerControl(
        title,
        fieldSelector,
        'title',
        await readDatepickerTitle(page),
      );
      await pause(page);
    }
    yearVisible = await isLocatorVisible(yearSelect);
  }
  const titleText = await readDatepickerTitle(page);
  if (!yearVisible) {
    throw passportDatepickerError(fieldSelector, 'year control', titleText);
  }

  const yearText = String(date.year);
  const yearOption = await findDatepickerOption(yearSelect, yearText, [
    yearText,
  ]);
  if (yearOption === undefined) {
    throw passportDatepickerError(fieldSelector, 'year option', titleText);
  }
  await chooseDatepickerOption(
    yearSelect,
    yearOption,
    fieldSelector,
    'year option',
    titleText,
  );
  await pause(page);

  const monthSelect = page.locator(ITALY_VMS_SELECTORS.datePickerMonth);
  if (!(await isLocatorVisible(monthSelect))) {
    throw passportDatepickerError(
      fieldSelector,
      'month control',
      await readDatepickerTitle(page),
    );
  }
  const monthValue = String(date.month - 1);
  const monthLabels = ITALY_VMS_DATEPICKER_MONTH_LABELS[date.month - 1];
  const monthOption = await findDatepickerOption(
    monthSelect,
    monthValue,
    monthLabels,
  );
  if (monthOption === undefined) {
    throw passportDatepickerError(
      fieldSelector,
      'month option',
      await readDatepickerTitle(page),
    );
  }
  const monthTitle = await readDatepickerTitle(page);
  await chooseDatepickerOption(
    monthSelect,
    monthOption,
    fieldSelector,
    'month option',
    monthTitle,
  );
  await pause(page);

  const dayTitle = await readDatepickerTitle(page);
  const dayText = String(date.day);
  const dayPadded = dayText.padStart(2, '0');
  const cells = popup.locator(
    `${ITALY_VMS_SELECTORS.datePickerDay}[data-year="${yearText}"][data-month="${monthValue}"]`,
  );
  const cellCount = await cells.count();
  for (let index = 0; index < cellCount; index += 1) {
    const cell = cells.nth(index);
    const className =
      (await cell.getAttribute('class', {
        timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
      })) ?? '';
    if (className.split(/\s+/).includes(ITALY_VMS_DATEPICKER_OTHER_MONTH_CLASS)) {
      continue;
    }
    const dayAnchor = cell
      .locator(ITALY_VMS_SELECTORS.datePickerDayAnchor)
      .nth(0);
    const anchorCount = await cell
      .locator(ITALY_VMS_SELECTORS.datePickerDayAnchor)
      .count();
    if (anchorCount < 1) {
      continue;
    }
    const rawText = await dayAnchor.textContent({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const label = (rawText ?? '').replace(/\s+/g, ' ').trim();
    if (label !== dayText && label !== dayPadded) {
      continue;
    }
    await clickDatepickerControl(dayAnchor, fieldSelector, 'day control', dayTitle);
    return;
  }
  throw passportDatepickerError(fieldSelector, 'day control', dayTitle);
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
      throw new Error(ITALY_VMS_SELECTION_UNCHANGED_MESSAGE);
    }
    return;
  }
  throw new Error(ITALY_VMS_SELECTION_UNCHANGED_MESSAGE);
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

  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.surnameRu),
    passport.surnameRu,
  );
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.givenNameRu),
    passport.givenNameRu,
  );

  const patronymicRu = passport.patronymicRu ?? '';
  if (patronymicRu.trim() === '') {
    await page.locator(ITALY_VMS_SELECTORS.noPatronymic).click({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
  } else {
    await typeIntoField(
      page.locator(ITALY_VMS_SELECTORS.patronymicRu),
      patronymicRu,
    );
  }

  await clickPassportDate(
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

  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.passportNumber),
    passport.passportNumber,
  );
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.surnameEn),
    passport.surnameEn,
  );
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.givenNameEn),
    passport.givenNameEn,
  );
  await clickPassportDate(page, ITALY_VMS_SELECTORS.issuedOn, passport.issuedOn);
  await clickPassportDate(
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

  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.homeCity),
    passport.homeCity,
  );
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.homeAddress),
    passport.homeAddress,
  );
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.applicantEmail),
    passport.email,
  );

  const phone = passport.phone.startsWith('+')
    ? passport.phone.slice(1)
    : passport.phone;
  await typeIntoField(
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
  await typeIntoField(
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
  await typeIntoField(page.locator(selector), text);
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
    await typeIntoField(page.locator(ITALY_VMS_SELECTORS.employerPhone), phone);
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
