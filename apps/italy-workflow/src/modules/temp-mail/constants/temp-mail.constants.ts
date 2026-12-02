export const TEMP_MAIL_URL = 'https://temp-mail.org/';

export const TEMP_MAIL_ADDRESS_SELECTOR = '#mail';

export const TEMP_MAIL_REFRESH_SELECTOR = '#click-to-refresh';

export const TEMP_MAIL_CHANGE_SELECTOR = '#click-to-change';

export const TEMP_MAIL_MESSAGES_BOX_SELECTOR =
  'xpath=//*[@id="tm-body"]/main/div[1]/div/div[2]/div[2]/div/div[1]/div/div[4]';

export const TEMP_MAIL_MESSAGE_LINK_SELECTOR = 'a[data-mail-id]';

export const TEMP_MAIL_MESSAGE_BODY_SELECTOR =
  'xpath=//*[@id="tm-body"]/main/div[1]/div/div[2]/div[2]/div/div[1]/div/div[2]/div[3]';

export const TEMP_MAIL_BACK_SELECTOR =
  'xpath=//*[@id="tm-body"]/main/div[1]/div/div[2]/div[2]/div/div[1]/div/div[1]/div[1]/a';

export const TEMP_MAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const TEMP_MAIL_LOADING_PREFIX = 'loading';

export const TEMP_MAIL_OTP_PATTERN = /Код подтверждения:\s*(\d{3}-\d{3})/;

export const TEMP_MAIL_ADDRESS_NOT_READY_MESSAGE =
  'Mailbox address was not ready (temp-mail.org may be rate-limiting new mailboxes)';

export const TEMP_MAIL_PAGE_NOT_OPENED_MESSAGE =
  'Temp-mail.org page did not open';

export const TEMP_MAIL_ADDRESS_RETRY_EVERY_MS = 5_000;

export const TEMP_MAIL_INBOX_TIMEOUT_MESSAGE = 'Inbox message did not arrive';

export const TEMP_MAIL_CODE_NOT_FOUND_MESSAGE =
  'Confirmation code was not found in the opened message';

export const TEMP_MAIL_BACK_NOT_AVAILABLE_MESSAGE =
  'Mailbox back control was not available';

export const TEMP_MAIL_NAVIGATION_TIMEOUT_MS = 45_000;

export const TEMP_MAIL_GOTO_ATTEMPT_TIMEOUT_MS = 15_000;

export const TEMP_MAIL_GOTO_ATTEMPTS = 3;

export const TEMP_MAIL_ACTION_TIMEOUT_MS = 45_000;

export const TEMP_MAIL_POLL_INTERVAL_MS = 250;

export const TEMP_MAIL_ADDRESS_TIMEOUT_MS = 45_000;

export const TEMP_MAIL_INBOX_TIMEOUT_MS = 90_000;
