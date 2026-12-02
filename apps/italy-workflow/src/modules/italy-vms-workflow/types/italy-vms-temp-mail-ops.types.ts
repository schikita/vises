import type { ItalyVmsPatchrightPage } from './patchright-surface.types';

/**
 * Mailbox ops supplied by ItalyVmsWorkflowService from TempMailService.
 * Keeps the browser flow free of Nest DI while calling the temp-mail module API.
 */
export type ItalyVmsTempMailOps = {
  openPage: (page: ItalyVmsPatchrightPage) => Promise<void>;
  readAddress: (page: ItalyVmsPatchrightPage) => Promise<string>;
  openInboxMessage: (page: ItalyVmsPatchrightPage) => Promise<void>;
  readConfirmationCode: (page: ItalyVmsPatchrightPage) => Promise<string>;
  clickBack: (page: ItalyVmsPatchrightPage) => Promise<void>;
};
