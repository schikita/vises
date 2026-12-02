/**
 * Minimal page surface for temp-mail.org browser ops. Callers pass a compatible
 * Patchright page; temp-mail does not import italy-vms-workflow types.
 */

export type TempMailClickOptions = {
  timeout?: number;
};

export type TempMailLocator = {
  click: (options?: TempMailClickOptions) => Promise<void>;
  inputValue: (options?: { timeout?: number }) => Promise<string>;
  textContent: (options?: { timeout?: number }) => Promise<string | null>;
  getAttribute: (
    name: string,
    options?: { timeout?: number },
  ) => Promise<string | null>;
  isVisible: (options?: { timeout?: number }) => Promise<boolean>;
  count: () => Promise<number>;
  nth: (index: number) => TempMailLocator;
  locator: (selector: string) => TempMailLocator;
};

export type TempMailPage = {
  goto: (
    url: string,
    options?: {
      timeout?: number;
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
    },
  ) => Promise<unknown>;
  reload: (options?: {
    timeout?: number;
    waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
  }) => Promise<unknown>;
  locator: (selector: string) => TempMailLocator;
  waitForTimeout: (timeout: number) => Promise<void>;
};
