export const MAIL_TM_URL = 'https://mail.tm/';

export const MAIL_TM_ADDRESS_SELECTOR = '#Dont_use_WEB_use_API_OK';

export const MAIL_TM_NOTICE_FRAME_SELECTOR =
  'iframe[title="SP Consent Message"]';

export const MAIL_TM_NOTICE_ACCEPT_SELECTOR =
  '#notice > div:nth-child(4) > button';

export const MAIL_TM_MESSAGE_LINK_SELECTOR = 'ul > li > a';

export const MAIL_TM_MESSAGE_FRAME_SELECTOR = 'iframe.w-full';

export const MAIL_TM_MESSAGE_TEXT_SELECTOR = 'div.whitespace-pre-wrap';

export const MAIL_TM_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAIL_TM_OTP_PATTERN = /Код подтверждения:\s*(\d{3}-\d{3})/;

export const MAIL_TM_ADDRESS_NOT_READY_MESSAGE = 'Mailbox address was not ready';

export const MAIL_TM_NOTICE_NOT_SHOWN_MESSAGE =
  'Mailbox privacy notice was not shown';

export const MAIL_TM_INBOX_TIMEOUT_MESSAGE = 'Inbox message did not arrive';

export const MAIL_TM_CODE_NOT_FOUND_MESSAGE =
  'Confirmation code was not found in the opened message';

export const MAIL_TM_BACK_NOT_AVAILABLE_MESSAGE =
  'Mailbox back control was not available';
