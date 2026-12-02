export {
  collectSmtpDataStream,
  createSmtpMessageTooLargeError,
  createSmtpTemporaryFailureError,
  createSmtpUserUnknownError,
  extractFirstAddress,
  mapParsedAttachments,
  normalizeSmtpAddress,
  resolveParsedDate,
  resolveParsedHtmlBody,
  resolveParsedRfcMessageId,
  resolveParsedSubject,
  resolveParsedTextBody,
} from './inbound-smtp.utils';
