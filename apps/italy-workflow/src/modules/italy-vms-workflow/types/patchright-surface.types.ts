/**
 * Hand-written Patchright surface. Do not import the patchright package types.
 * Prefer keyboard entry via pressSequentially. locator.fill is allowed only for
 * the other-sponsor free-text field (#mezziwhomother).
 */

export type ItalyVmsPatchrightKey = 'ArrowUp' | 'ArrowDown' | 'Enter' | 'Escape';

export type ItalyVmsPatchrightClickOptions = {
  force?: boolean;
  timeout?: number;
};

export type ItalyVmsPatchrightPressOptions = {
  delay?: number;
  timeout?: number;
};

export type ItalyVmsPatchrightFillOptions = {
  timeout?: number;
};

export type ItalyVmsPatchrightLocator = {
  click: (options?: ItalyVmsPatchrightClickOptions) => Promise<void>;
  focus: (options?: { timeout?: number }) => Promise<void>;
  fill: (
    text: string,
    options?: ItalyVmsPatchrightFillOptions,
  ) => Promise<void>;
  press: (
    key: ItalyVmsPatchrightKey,
    options?: ItalyVmsPatchrightPressOptions,
  ) => Promise<void>;
  pressSequentially: (
    text: string,
    options?: ItalyVmsPatchrightPressOptions,
  ) => Promise<void>;
  inputValue: (options?: { timeout?: number }) => Promise<string>;
  textContent: (options?: { timeout?: number }) => Promise<string | null>;
  getAttribute: (
    name: string,
    options?: { timeout?: number },
  ) => Promise<string | null>;
  isChecked: (options?: { timeout?: number }) => Promise<boolean>;
  isVisible: (options?: { timeout?: number }) => Promise<boolean>;
  count: () => Promise<number>;
  nth: (index: number) => ItalyVmsPatchrightLocator;
  locator: (selector: string) => ItalyVmsPatchrightLocator;
};

export type ItalyVmsPatchrightDialog = {
  message: () => string;
  accept: () => Promise<void>;
};

export type ItalyVmsPatchrightPageError = {
  message: string;
};

export type ItalyVmsPatchrightFrameLocator = {
  locator: (selector: string) => ItalyVmsPatchrightLocator;
};

export type ItalyVmsPatchrightPage = {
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
  bringToFront: () => Promise<void>;
  locator: (selector: string) => ItalyVmsPatchrightLocator;
  frameLocator: (selector: string) => ItalyVmsPatchrightFrameLocator;
  addInitScript: (script: string) => Promise<void>;
  url: () => string;
  title: () => Promise<string>;
  waitForTimeout: (timeout: number) => Promise<void>;
  on: {
    (
      event: 'dialog',
      handler: (dialog: ItalyVmsPatchrightDialog) => void | Promise<void>,
    ): void;
    (event: 'pageerror', handler: (error: ItalyVmsPatchrightPageError) => void): void;
  };
};

export type ItalyVmsPatchrightBrowserContext = {
  newPage: () => Promise<ItalyVmsPatchrightPage>;
  close: () => Promise<void>;
};

export type ItalyVmsPatchrightBrowser = {
  newContext: (options?: {
    viewport?: { width: number; height: number };
  }) => Promise<ItalyVmsPatchrightBrowserContext>;
  close: () => Promise<void>;
};

export type ItalyVmsPatchrightChromium = {
  launch: (options: {
    headless: boolean;
    channel: 'chrome';
    timeout: number;
    args?: string[];
  }) => Promise<ItalyVmsPatchrightBrowser>;
};

export type ItalyVmsPatchrightModule = {
  chromium: ItalyVmsPatchrightChromium;
};
