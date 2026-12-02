/**
 * Minimal Patchright locator/page surface for Italy VMS field-fill helpers.
 * Callers pass a compatible page; fill does not import italy-vms-workflow types.
 */

export type ItalyVmsFillClickOptions = {
  force?: boolean;
  timeout?: number;
};

export type ItalyVmsFillPressOptions = {
  delay?: number;
  timeout?: number;
};

export type ItalyVmsFillKey =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'Enter'
  | 'Escape';

export type ItalyVmsFillLocator = {
  click: (options?: ItalyVmsFillClickOptions) => Promise<void>;
  focus: (options?: { timeout?: number }) => Promise<void>;
  press: (
    key: ItalyVmsFillKey,
    options?: ItalyVmsFillPressOptions,
  ) => Promise<void>;
  pressSequentially: (
    text: string,
    options?: ItalyVmsFillPressOptions,
  ) => Promise<void>;
  inputValue: (options?: { timeout?: number }) => Promise<string>;
  textContent: (options?: { timeout?: number }) => Promise<string | null>;
  getAttribute: (
    name: string,
    options?: { timeout?: number },
  ) => Promise<string | null>;
  isVisible: (options?: { timeout?: number }) => Promise<boolean>;
  count: () => Promise<number>;
  nth: (index: number) => ItalyVmsFillLocator;
  locator: (selector: string) => ItalyVmsFillLocator;
};

export type ItalyVmsFillPage = {
  locator: (selector: string) => ItalyVmsFillLocator;
  waitForTimeout: (timeout: number) => Promise<void>;
};
