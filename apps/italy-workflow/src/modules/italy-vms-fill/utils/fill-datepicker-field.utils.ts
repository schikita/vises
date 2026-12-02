import {
  ITALY_VMS_FILL_DATEPICKER_MONTH_LABELS,
  ITALY_VMS_FILL_DATEPICKER_OTHER_MONTH_CLASS,
  ITALY_VMS_FILL_DATEPICKER_SELECTORS,
} from '../constants/italy-vms-fill-datepicker.constants';
import {
  ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
  ITALY_VMS_FILL_POLL_INTERVAL_MS,
} from '../constants/italy-vms-fill-timing.constants';
import type { ItalyVmsFillDateParts } from '../types/italy-vms-fill-date.types';
import type {
  ItalyVmsFillLocator,
  ItalyVmsFillPage,
} from '../types/italy-vms-fill-locator.types';

const pause = async (page: ItalyVmsFillPage): Promise<void> => {
  await page.waitForTimeout(ITALY_VMS_FILL_POLL_INTERVAL_MS);
};

const isLocatorVisible = async (
  locator: ItalyVmsFillLocator,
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

const datepickerError = (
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
  page: ItalyVmsFillPage,
): Promise<string> => {
  try {
    const text = await page
      .locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.title)
      .textContent({ timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS });
    return (text ?? '').replace(/\s+/g, ' ').trim();
  } catch {
    return '';
  }
};

const clickDatepickerControl = async (
  locator: ItalyVmsFillLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  try {
    await locator.click({ timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS });
  } catch {
    throw datepickerError(fieldSelector, control, title);
  }
};

const clickDatepickerOption = async (
  locator: ItalyVmsFillLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  try {
    await locator.click({
      force: true,
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
    });
  } catch {
    throw datepickerError(fieldSelector, control, title);
  }
};

const findDatepickerOption = async (
  select: ItalyVmsFillLocator,
  valueText: string,
  labels: readonly string[],
): Promise<ItalyVmsFillLocator | undefined> => {
  const options = select.locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.option);
  const count = await options.count();
  let labelMatch: ItalyVmsFillLocator | undefined;
  for (let index = 0; index < count; index += 1) {
    const option = options.nth(index);
    const rawValue = await option.getAttribute('value', {
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
    });
    const rawLabel = await option.textContent({
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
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
  select: ItalyVmsFillLocator,
  option: ItalyVmsFillLocator,
  fieldSelector: string,
  control: string,
  title: string,
): Promise<void> => {
  const optionValue = (
    (await option.getAttribute('value', {
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
    })) ?? ''
  ).trim();
  const optionLabel = (
    (await option.textContent({
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
    })) ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim();
  await clickDatepickerControl(select, fieldSelector, control, title);
  await clickDatepickerOption(option, fieldSelector, control, title);
  let selected = '';
  try {
    selected = (
      await select.inputValue({ timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS })
    ).trim();
  } catch {
    throw datepickerError(fieldSelector, control, title);
  }
  const expected = optionValue !== '' ? optionValue : optionLabel;
  if (selected !== expected) {
    throw datepickerError(fieldSelector, control, title);
  }
};

/**
 * Opens the jQuery UI datepicker for `fieldSelector` and picks year/month/day.
 */
export const fillDatepickerField = async (
  page: ItalyVmsFillPage,
  fieldSelector: string,
  date: ItalyVmsFillDateParts,
): Promise<void> => {
  const field = page.locator(fieldSelector);
  const popup = page.locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.popup);
  try {
    await field.click({ timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS });
  } catch {
    throw new Error(`Passport datepicker did not open for ${fieldSelector}`);
  }
  await pause(page);
  let popupVisible = await isLocatorVisible(popup);
  if (!popupVisible) {
    const trigger = page.locator(
      `${fieldSelector} + ${ITALY_VMS_FILL_DATEPICKER_SELECTORS.trigger}`,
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

  const yearSelect = page.locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.year);
  let yearVisible = await isLocatorVisible(yearSelect);
  if (!yearVisible) {
    const title = page.locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.title);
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
    throw datepickerError(fieldSelector, 'year control', titleText);
  }

  const yearText = String(date.year);
  const yearOption = await findDatepickerOption(yearSelect, yearText, [
    yearText,
  ]);
  if (yearOption === undefined) {
    throw datepickerError(fieldSelector, 'year option', titleText);
  }
  await chooseDatepickerOption(
    yearSelect,
    yearOption,
    fieldSelector,
    'year option',
    titleText,
  );
  await pause(page);

  const monthSelect = page.locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.month);
  if (!(await isLocatorVisible(monthSelect))) {
    throw datepickerError(
      fieldSelector,
      'month control',
      await readDatepickerTitle(page),
    );
  }
  const monthValue = String(date.month - 1);
  const monthLabels = ITALY_VMS_FILL_DATEPICKER_MONTH_LABELS[date.month - 1];
  const monthOption = await findDatepickerOption(
    monthSelect,
    monthValue,
    monthLabels ?? [],
  );
  if (monthOption === undefined) {
    throw datepickerError(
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
    `${ITALY_VMS_FILL_DATEPICKER_SELECTORS.day}[data-year="${yearText}"][data-month="${monthValue}"]`,
  );
  const cellCount = await cells.count();
  for (let index = 0; index < cellCount; index += 1) {
    const cell = cells.nth(index);
    const className =
      (await cell.getAttribute('class', {
        timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
      })) ?? '';
    if (
      className
        .split(/\s+/)
        .includes(ITALY_VMS_FILL_DATEPICKER_OTHER_MONTH_CLASS)
    ) {
      continue;
    }
    const dayAnchor = cell
      .locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.dayAnchor)
      .nth(0);
    const anchorCount = await cell
      .locator(ITALY_VMS_FILL_DATEPICKER_SELECTORS.dayAnchor)
      .count();
    if (anchorCount < 1) {
      continue;
    }
    const rawText = await dayAnchor.textContent({
      timeout: ITALY_VMS_FILL_ACTION_TIMEOUT_MS,
    });
    const label = (rawText ?? '').replace(/\s+/g, ' ').trim();
    if (label !== dayText && label !== dayPadded) {
      continue;
    }
    await clickDatepickerControl(
      dayAnchor,
      fieldSelector,
      'day control',
      dayTitle,
    );
    return;
  }
  throw datepickerError(fieldSelector, 'day control', dayTitle);
};
