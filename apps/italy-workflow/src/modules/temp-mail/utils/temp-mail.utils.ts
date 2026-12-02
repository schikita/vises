import {
  TEMP_MAIL_ACTION_TIMEOUT_MS,
  TEMP_MAIL_ADDRESS_NOT_READY_MESSAGE,
  TEMP_MAIL_ADDRESS_PATTERN,
  TEMP_MAIL_ADDRESS_RETRY_EVERY_MS,
  TEMP_MAIL_ADDRESS_SELECTOR,
  TEMP_MAIL_ADDRESS_TIMEOUT_MS,
  TEMP_MAIL_BACK_NOT_AVAILABLE_MESSAGE,
  TEMP_MAIL_BACK_SELECTOR,
  TEMP_MAIL_CHANGE_SELECTOR,
  TEMP_MAIL_CODE_NOT_FOUND_MESSAGE,
  TEMP_MAIL_GOTO_ATTEMPT_TIMEOUT_MS,
  TEMP_MAIL_GOTO_ATTEMPTS,
  TEMP_MAIL_INBOX_TIMEOUT_MESSAGE,
  TEMP_MAIL_INBOX_TIMEOUT_MS,
  TEMP_MAIL_LOADING_PREFIX,
  TEMP_MAIL_MESSAGE_BODY_SELECTOR,
  TEMP_MAIL_MESSAGE_LINK_SELECTOR,
  TEMP_MAIL_MESSAGES_BOX_SELECTOR,
  TEMP_MAIL_OTP_PATTERN,
  TEMP_MAIL_PAGE_NOT_OPENED_MESSAGE,
  TEMP_MAIL_POLL_INTERVAL_MS,
  TEMP_MAIL_REFRESH_SELECTOR,
  TEMP_MAIL_URL,
} from '../constants/temp-mail.constants';
import type {
  TempMailLocator,
  TempMailPage,
} from '../types/temp-mail-page.types';

const pause = async (page: TempMailPage): Promise<void> => {
  await page.waitForTimeout(TEMP_MAIL_POLL_INTERVAL_MS);
};

const stripTags = (value: string): string => value.replace(/<[^>]*>/g, ' ');

const captureConfirmationCode = (raw: string): string | undefined => {
  const match = stripTags(raw).match(TEMP_MAIL_OTP_PATTERN);
  if (match === null) {
    return undefined;
  }
  const code = match[1];
  if (code === undefined || code === '') {
    return undefined;
  }
  return code;
};

const clickOpenedNextView = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : '';
  return (
    message.includes('navigation') ||
    message.includes('detached') ||
    message.includes('not attached') ||
    message.includes('Target closed') ||
    message.includes('Execution context was destroyed')
  );
};

const isReadyMailboxAddress = (value: string): boolean => {
  if (value.toLowerCase().startsWith(TEMP_MAIL_LOADING_PREFIX)) {
    return false;
  }
  return TEMP_MAIL_ADDRESS_PATTERN.test(value);
};

const mailboxInputVisible = async (page: TempMailPage): Promise<boolean> => {
  const input = page.locator(TEMP_MAIL_ADDRESS_SELECTOR);
  try {
    return (await input.count()) >= 1;
  } catch {
    return false;
  }
};

const messagesRegion = (page: TempMailPage): TempMailLocator =>
  page.locator(TEMP_MAIL_MESSAGES_BOX_SELECTOR);

const messageLinks = (page: TempMailPage): TempMailLocator =>
  messagesRegion(page).locator(TEMP_MAIL_MESSAGE_LINK_SELECTOR);

const messageBody = (page: TempMailPage): TempMailLocator =>
  page.locator(TEMP_MAIL_MESSAGE_BODY_SELECTOR);

const backLink = (page: TempMailPage): TempMailLocator =>
  page.locator(TEMP_MAIL_BACK_SELECTOR);

export const openTempMailPage = async (page: TempMailPage): Promise<void> => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= TEMP_MAIL_GOTO_ATTEMPTS; attempt += 1) {
    try {
      await page.goto(TEMP_MAIL_URL, {
        timeout: TEMP_MAIL_GOTO_ATTEMPT_TIMEOUT_MS,
        waitUntil: 'commit',
      });
      const deadline = Date.now() + TEMP_MAIL_GOTO_ATTEMPT_TIMEOUT_MS;
      while (Date.now() < deadline) {
        if (await mailboxInputVisible(page)) {
          return;
        }
        await pause(page);
      }
      lastError = new Error(TEMP_MAIL_PAGE_NOT_OPENED_MESSAGE);
    } catch (error: unknown) {
      lastError = error;
    }
  }
  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new Error(TEMP_MAIL_PAGE_NOT_OPENED_MESSAGE);
};

const readMailboxFieldText = async (
  input: TempMailLocator,
): Promise<string> => {
  try {
    const dataValue = await input.getAttribute('data-value', {
      timeout: TEMP_MAIL_POLL_INTERVAL_MS * 8,
    });
    if (dataValue !== null && dataValue.trim() !== '') {
      return dataValue.trim();
    }
  } catch {
    // Attribute can be missing while the mailbox field initializes.
  }
  try {
    return (
      await input.inputValue({
        timeout: TEMP_MAIL_POLL_INTERVAL_MS * 8,
      })
    ).trim();
  } catch {
    return '';
  }
};

const clickMailboxRecoveryControl = async (
  page: TempMailPage,
  selector: string,
): Promise<void> => {
  const control = page.locator(selector);
  try {
    if ((await control.count()) < 1) {
      return;
    }
    await control.nth(0).click({ timeout: TEMP_MAIL_ACTION_TIMEOUT_MS });
  } catch {
    // Recovery clicks are best-effort while waiting for a mailbox.
  }
};

export const readMailboxAddress = async (
  page: TempMailPage,
): Promise<string> => {
  const input = page.locator(TEMP_MAIL_ADDRESS_SELECTOR);
  const deadline = Date.now() + TEMP_MAIL_ADDRESS_TIMEOUT_MS;
  let nextRecoveryAt = Date.now() + TEMP_MAIL_ADDRESS_RETRY_EVERY_MS;
  let recoveryStep = 0;
  while (Date.now() < deadline) {
    let count = 0;
    try {
      count = await input.count();
    } catch {
      count = 0;
    }
    if (count >= 1) {
      const value = await readMailboxFieldText(input.nth(0));
      if (isReadyMailboxAddress(value)) {
        return value;
      }
    }
    if (Date.now() >= nextRecoveryAt) {
      if (recoveryStep % 2 === 0) {
        await clickMailboxRecoveryControl(page, TEMP_MAIL_REFRESH_SELECTOR);
      } else {
        await clickMailboxRecoveryControl(page, TEMP_MAIL_CHANGE_SELECTOR);
      }
      recoveryStep += 1;
      nextRecoveryAt = Date.now() + TEMP_MAIL_ADDRESS_RETRY_EVERY_MS;
    }
    await pause(page);
  }
  throw new Error(TEMP_MAIL_ADDRESS_NOT_READY_MESSAGE);
};

export const openFirstInboxMessage = async (
  page: TempMailPage,
): Promise<void> => {
  const links = messageLinks(page);
  const deadline = Date.now() + TEMP_MAIL_INBOX_TIMEOUT_MS;
  while (Date.now() < deadline) {
    let count = 0;
    try {
      count = await links.count();
    } catch {
      count = 0;
    }
    if (count >= 1) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        break;
      }
      try {
        await links.nth(0).click({ timeout: remaining });
        return;
      } catch (error: unknown) {
        if (clickOpenedNextView(error)) {
          return;
        }
      }
    }
    await pause(page);
  }
  throw new Error(TEMP_MAIL_INBOX_TIMEOUT_MESSAGE);
};

export const readMailboxConfirmationCode = async (
  page: TempMailPage,
): Promise<string> => {
  const body = messageBody(page);
  const deadline = Date.now() + TEMP_MAIL_ACTION_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const count = await body.count();
      if (count >= 1) {
        const text = await body.nth(0).textContent({
          timeout: TEMP_MAIL_ACTION_TIMEOUT_MS,
        });
        const code = captureConfirmationCode(text ?? '');
        if (code !== undefined) {
          return code;
        }
      }
    } catch {
      // Body region can detach while the message view settles.
    }
    await pause(page);
  }
  throw new Error(TEMP_MAIL_CODE_NOT_FOUND_MESSAGE);
};

export const clickTempMailBack = async (page: TempMailPage): Promise<void> => {
  try {
    await backLink(page).click({ timeout: TEMP_MAIL_ACTION_TIMEOUT_MS });
  } catch (error: unknown) {
    if (clickOpenedNextView(error)) {
      return;
    }
    throw new Error(TEMP_MAIL_BACK_NOT_AVAILABLE_MESSAGE);
  }
};
