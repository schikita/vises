import {
  ITALY_VMS_PAGE_ERROR_ATTRIBUTE,
  ITALY_VMS_PAGE_ERROR_COUNT_ATTRIBUTE,
  ITALY_VMS_PAGE_ERROR_PROBE,
  ITALY_VMS_SELECTORS,
  ITALY_VMS_VISA_TYPE_TIMEOUT_MESSAGE,
} from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_NAVIGATION_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
  ITALY_VMS_VISA_TYPE_WAIT_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsPatchrightDialog,
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
  ItalyVmsPatchrightPageError,
} from '../types/patchright-surface.types';
import type {
  ItalyVmsPageErrorProbe,
  ItalyVmsSelectOption,
} from '../types/italy-vms-workflow-result.types';
import { readSelectOptions } from '../../italy-vms-fill/utils/fill-select-field.utils';

export const attachItalyVmsDialogCollector = (
  page: ItalyVmsPatchrightPage,
  messages: string[],
): void => {
  const onDialog = (dialog: ItalyVmsPatchrightDialog): Promise<void> => {
    const text = dialog.message().trim();
    if (text !== '' && !messages.includes(text)) {
      messages.push(text);
    }
    return dialog.accept();
  };
  page.on('dialog', onDialog);
};

export const installItalyVmsPageErrorProbe = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  await page.addInitScript(ITALY_VMS_PAGE_ERROR_PROBE);
};

export const readItalyVmsPageErrorProbe = async (
  page: ItalyVmsPatchrightPage,
): Promise<ItalyVmsPageErrorProbe> => {
  const root = page.locator('html');
  try {
    const countRaw = await root.getAttribute(ITALY_VMS_PAGE_ERROR_COUNT_ATTRIBUTE, {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const message = await root.getAttribute(ITALY_VMS_PAGE_ERROR_ATTRIBUTE, {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    const parsed = Number(countRaw ?? '0');
    return {
      count: Number.isInteger(parsed) && parsed > 0 ? parsed : 0,
      message: (message ?? '').trim(),
    };
  } catch {
    return { count: 0, message: '' };
  }
};

export const attachItalyVmsPageErrorCollector = (
  page: ItalyVmsPatchrightPage,
  messages: string[],
): void => {
  const onPageError = (error: ItalyVmsPatchrightPageError): void => {
    const text = error.message.trim();
    if (text !== '' && !messages.includes(text)) {
      messages.push(text);
    }
  };
  page.on('pageerror', onPageError);
};

export const openItalyVmsForm = async (
  page: ItalyVmsPatchrightPage,
  formUrl: string,
): Promise<void> => {
  await page.goto(formUrl, {
    timeout: ITALY_VMS_NAVIGATION_TIMEOUT_MS,
    waitUntil: 'domcontentloaded',
  });
};

const pause = async (page: ItalyVmsPatchrightPage): Promise<void> => {
  await page.waitForTimeout(ITALY_VMS_POLL_INTERVAL_MS);
};

const readControlVisibility = async (
  locator: ItalyVmsPatchrightLocator,
): Promise<boolean | undefined> => {
  try {
    const count = await locator.count();
    if (count < 1) {
      return false;
    }
    return await locator.isVisible();
  } catch {
    return undefined;
  }
};

export const waitForItalyVmsAnyControlVisible = async (
  page: ItalyVmsPatchrightPage,
  selectors: readonly string[],
  timeoutMs: number,
): Promise<string | undefined> => {
  const deadline = Date.now() + timeoutMs;
  const visibleSelector = async (): Promise<string | undefined> => {
    for (const selector of selectors) {
      const visible = await readControlVisibility(page.locator(selector));
      if (visible === true) {
        return selector;
      }
    }
    return undefined;
  };
  while (Date.now() < deadline) {
    const found = await visibleSelector();
    if (found !== undefined) {
      return found;
    }
    await pause(page);
  }
  return visibleSelector();
};

export const waitForItalyVmsControlVisible = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  timeoutMs: number,
): Promise<boolean> => {
  const locator = page.locator(selector);
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const visible = await readControlVisibility(locator);
    if (visible === true) {
      return true;
    }
    await pause(page);
  }
  const visible = await readControlVisibility(locator);
  return visible === true;
};

export const waitForItalyVmsControlHidden = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  timeoutMs: number,
): Promise<boolean> => {
  const locator = page.locator(selector);
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const visible = await readControlVisibility(locator);
    if (visible === false) {
      return true;
    }
    await pause(page);
  }
  const visible = await readControlVisibility(locator);
  return visible === false;
};

export const waitForVisibleControl = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
): Promise<ItalyVmsPatchrightLocator> => {
  const locator = page.locator(selector);
  const deadline = Date.now() + ITALY_VMS_NAVIGATION_TIMEOUT_MS;
  while (Date.now() < deadline) {
    let count = 0;
    try {
      count = await locator.count();
    } catch {
      count = 0;
    }
    if (count > 0) {
      try {
        const visible = await locator.isVisible();
        if (visible) {
          return locator;
        }
      } catch {
        // The node can detach while the document is still loading.
      }
    }
    await pause(page);
  }
  throw new Error(`Control ${selector} was not visible`);
};

const hasSelectableValue = (options: readonly ItalyVmsSelectOption[]): boolean =>
  options.some((option): boolean => option.value.trim() !== '');

const sameOptionValues = (
  left: readonly ItalyVmsSelectOption[],
  right: readonly ItalyVmsSelectOption[],
): boolean => {
  if (left.length !== right.length) {
    return false;
  }
  for (let index = 0; index < left.length; index += 1) {
    const leftOption = left[index];
    const rightOption = right[index];
    if (leftOption === undefined || rightOption === undefined) {
      return false;
    }
    if (leftOption.value !== rightOption.value || leftOption.label !== rightOption.label) {
      return false;
    }
  }
  return true;
};

export const waitForVisaTypeOptions = async (
  page: ItalyVmsPatchrightPage,
  expectedCenterValue: string,
): Promise<ItalyVmsSelectOption[]> => {
  const deadline = Date.now() + ITALY_VMS_VISA_TYPE_WAIT_MS;
  const select = page.locator(ITALY_VMS_SELECTORS.visaType);
  const center = page.locator(ITALY_VMS_SELECTORS.center);
  const spinner = page.locator(ITALY_VMS_SELECTORS.visaTypeSpinner);

  while (Date.now() < deadline) {
    let centerValue = '';
    let visible = false;
    let spinnerCount = 0;
    try {
      centerValue = await center.inputValue({
        timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
      });
      visible = await select.isVisible();
      spinnerCount = await spinner.count();
    } catch {
      await pause(page);
      continue;
    }

    if (centerValue === expectedCenterValue && visible && spinnerCount === 0) {
      try {
        const options = await readSelectOptions(select);
        if (hasSelectableValue(options)) {
          await pause(page);
          const settledValue = await center.inputValue({
            timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
          });
          const settledSpinner = await spinner.count();
          const settledVisible = await select.isVisible();
          const settledOptions = await readSelectOptions(select);
          if (
            settledValue === expectedCenterValue &&
            settledVisible &&
            settledSpinner === 0 &&
            hasSelectableValue(settledOptions) &&
            sameOptionValues(options, settledOptions)
          ) {
            return settledOptions;
          }
        }
      } catch {
        // The select can detach while the center onchange reloads its options.
      }
    }
    await pause(page);
  }

  throw new Error(ITALY_VMS_VISA_TYPE_TIMEOUT_MESSAGE);
};

export const clickControl = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
): Promise<void> => {
  await page.locator(selector).click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
};

export const clickNextButton = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  try {
    await page.locator(ITALY_VMS_SELECTORS.nextButton).click({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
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

const readCount = async (
  locator: ItalyVmsPatchrightLocator,
): Promise<number | undefined> => {
  try {
    return await locator.count();
  } catch {
    return undefined;
  }
};

const readText = async (locator: ItalyVmsPatchrightLocator): Promise<string> => {
  try {
    const text = await locator.textContent({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    return (text ?? '').replace(/\s+/g, ' ').trim();
  } catch {
    return '';
  }
};

const readValue = async (locator: ItalyVmsPatchrightLocator): Promise<string> => {
  try {
    const value = await locator.inputValue({
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    return value.trim();
  } catch {
    return '';
  }
};

const appendUnique = (target: string[], value: string): void => {
  const trimmed = value.trim();
  if (trimmed !== '' && !target.includes(trimmed)) {
    target.push(trimmed);
  }
};

const readValidationErrors = async (
  page: ItalyVmsPatchrightPage,
): Promise<string[]> => {
  const errors: string[] = [];
  const lastError = await readValue(page.locator(ITALY_VMS_SELECTORS.lastError));
  appendUnique(errors, lastError);

  const tips = page.locator(ITALY_VMS_SELECTORS.validationTip);
  const tipCount = await readCount(tips);
  const count = tipCount ?? 0;
  for (let index = 0; index < count; index += 1) {
    const tip = tips.nth(index);
    let visible = false;
    try {
      visible = await tip.isVisible();
    } catch {
      visible = false;
    }
    if (!visible) {
      continue;
    }
    appendUnique(errors, await readText(tip));
  }
  return errors;
};

export const readItalyVmsControlText = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
): Promise<string> => {
  return readText(page.locator(selector));
};

export const readPageUrl = (page: ItalyVmsPatchrightPage): string => {
  try {
    return page.url();
  } catch {
    return '';
  }
};

export const readPageTitle = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  try {
    return await page.title();
  } catch {
    return '';
  }
};

export const readItalyVmsValidationErrors = async (
  page: ItalyVmsPatchrightPage,
  dialogMessages: readonly string[],
  pageErrors: readonly string[],
  pageErrorsBeforeAction: number,
  probeBeforeAction: ItalyVmsPageErrorProbe,
): Promise<string[]> => {
  const probe = await readItalyVmsPageErrorProbe(page);
  const errors = await readValidationErrors(page);
  for (const message of dialogMessages) {
    appendUnique(errors, message);
  }
  for (const message of pageErrors.slice(pageErrorsBeforeAction)) {
    appendUnique(errors, message);
  }
  if (probe.count > probeBeforeAction.count) {
    appendUnique(errors, probe.message);
  }
  return errors;
};
