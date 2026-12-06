/** Mail ops injected into the browser start-form flow (no Nest DI in utils). */
export type ItalyVmsStartFormMailOps = {
  mailboxAddress: string;
  waitForVerificationCode: () => Promise<string>;
};
