import {
  MAIL_TM_ADDRESS_NOT_READY_MESSAGE,
  MAIL_TM_ADDRESS_PATTERN,
  MAIL_TM_ADDRESS_SELECTOR,
  MAIL_TM_BACK_NOT_AVAILABLE_MESSAGE,
  MAIL_TM_NOTICE_ACCEPT_SELECTOR,
  MAIL_TM_NOTICE_FRAME_SELECTOR,
  MAIL_TM_NOTICE_NOT_SHOWN_MESSAGE,
  MAIL_TM_CODE_NOT_FOUND_MESSAGE,
  MAIL_TM_INBOX_TIMEOUT_MESSAGE,
  MAIL_TM_MESSAGE_FRAME_SELECTOR,
  MAIL_TM_MESSAGE_LINK_SELECTOR,
  MAIL_TM_MESSAGE_TEXT_SELECTOR,
  MAIL_TM_OTP_PATTERN,
  MAIL_TM_URL,
} from '../constants/mail-tm.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_MAIL_ADDRESS_TIMEOUT_MS,
  ITALY_VMS_MAIL_INBOX_TIMEOUT_MS,
  ITALY_VMS_NAVIGATION_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
} from '../constants/start-form-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';

const pause = async (page: ItalyVmsPatchrightPage): Promise<void> => {
  await page.waitForTimeout(ITALY_VMS_POLL_INTERVAL_MS);
};

const mailBackLink = (
  page: ItalyVmsPatchrightPage,
): ItalyVmsPatchrightLocator =>
  page.locator('main').locator('div.mx-auto.max-w-7xl').locator(':scope > a');

const stripTags = (value: string): string => value.replace(/<[^>]*>/g, ' ');

const captureConfirmationCode = (raw: string): string | undefined => {
  const match = stripTags(raw).match(MAIL_TM_OTP_PATTERN);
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

const readFrameDocument = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  const frame = page.locator(MAIL_TM_MESSAGE_FRAME_SELECTOR);
  try {
    const count = await frame.count();
    if (count < 1) {
      return '';
    }
    const srcdoc = await frame.nth(0).getAttribute('srcdoc', {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    });
    return srcdoc ?? '';
  } catch {
    return '';
  }
};

const messageViewOpen = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  try {
    const count = await mailBackLink(page).count();
    return count >= 1;
  } catch {
    return false;
  }
};

const readMessageText = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  const nodes = page.locator(MAIL_TM_MESSAGE_TEXT_SELECTOR);
  try {
    const count = await nodes.count();
    const parts: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const text = await nodes.nth(index).textContent({
        timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
      });
      parts.push(text ?? '');
    }
    return parts.join('\n');
  } catch {
    return '';
  }
};

export const openMailTmPage = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  await page.goto(MAIL_TM_URL, {
    timeout: ITALY_VMS_NAVIGATION_TIMEOUT_MS,
    waitUntil: 'domcontentloaded',
  });
};

export const acceptMailTmNotice = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  const frame = page.locator(MAIL_TM_NOTICE_FRAME_SELECTOR);
  const button = page
    .frameLocator(MAIL_TM_NOTICE_FRAME_SELECTOR)
    .locator(MAIL_TM_NOTICE_ACCEPT_SELECTOR);
  const deadline = Date.now() + ITALY_VMS_MAIL_ADDRESS_TIMEOUT_MS;
  while (Date.now() < deadline) {
    let visible = false;
    try {
      const frameCount = await frame.count();
      if (frameCount >= 1 && (await frame.nth(0).isVisible())) {
        const count = await button.count();
        if (count >= 1) {
          visible = await button.nth(0).isVisible();
        }
      }
    } catch {
      visible = false;
    }
    if (visible) {
      try {
        await button.nth(0).click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
      } catch (error: unknown) {
        if (!clickOpenedNextView(error)) {
          throw error;
        }
      }
      await page.reload({
        timeout: ITALY_VMS_NAVIGATION_TIMEOUT_MS,
        waitUntil: 'domcontentloaded',
      });
      return;
    }
    await pause(page);
  }
  throw new Error(MAIL_TM_NOTICE_NOT_SHOWN_MESSAGE);
};

export const readMailboxAddress = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  const input = page.locator(MAIL_TM_ADDRESS_SELECTOR);
  const deadline = Date.now() + ITALY_VMS_MAIL_ADDRESS_TIMEOUT_MS;
  while (Date.now() < deadline) {
    let count = 0;
    try {
      count = await input.count();
    } catch {
      count = 0;
    }
    if (count >= 1) {
      try {
        const value = (
          await input.nth(0).inputValue({
            timeout: ITALY_VMS_POLL_INTERVAL_MS * 8,
          })
        ).trim();
        if (MAIL_TM_ADDRESS_PATTERN.test(value)) {
          return value;
        }
      } catch {
        // The field can detach while mail.tm replaces the placeholder.
      }
    }
    await pause(page);
  }
  throw new Error(MAIL_TM_ADDRESS_NOT_READY_MESSAGE);
};

export const openFirstInboxMessage = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  const links = page.locator(MAIL_TM_MESSAGE_LINK_SELECTOR);
  const deadline = Date.now() + ITALY_VMS_MAIL_INBOX_TIMEOUT_MS;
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
  throw new Error(MAIL_TM_INBOX_TIMEOUT_MESSAGE);
};

export const readMailboxConfirmationCode = async (
  page: ItalyVmsPatchrightPage,
): Promise<string> => {
  const deadline = Date.now() + ITALY_VMS_ACTION_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const srcdoc = await readFrameDocument(page);
    if (srcdoc.trim() !== '') {
      const fromFrame = captureConfirmationCode(srcdoc);
      if (fromFrame !== undefined) {
        return fromFrame;
      }
    }
    if (await messageViewOpen(page)) {
      const fromText = captureConfirmationCode(await readMessageText(page));
      if (fromText !== undefined) {
        return fromText;
      }
    }
    await pause(page);
  }
  throw new Error(MAIL_TM_CODE_NOT_FOUND_MESSAGE);
};

export const clickMailTmBack = async (
  page: ItalyVmsPatchrightPage,
): Promise<void> => {
  try {
    await mailBackLink(page).click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS });
  } catch (error: unknown) {
    if (clickOpenedNextView(error)) {
      return;
    }
    throw new Error(MAIL_TM_BACK_NOT_AVAILABLE_MESSAGE);
  }
};
