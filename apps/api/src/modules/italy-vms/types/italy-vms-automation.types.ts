export type ItalyVmsSelectOption = {
  value: string;
  label: string;
};

/**
 * Compact automation summary stored in `automation_json` and returned on create.
 * Never include passport/email/phone from the Italy payload.
 */
export type ItalyVmsAutomationSummary = {
  attempted: boolean;
  driverHttpStatus?: number;
  advanced?: boolean;
  validationErrors?: string[];
  selectedCenter?: ItalyVmsSelectOption;
  selectedVisaType?: ItalyVmsSelectOption;
  mailboxAddress?: string;
  errorMessage?: string;
  mismatchField?: string;
  availableOptions?: ItalyVmsSelectOption[];
};

/** Raw driver HTTP outcome before status mapping (no PII). */
export type ItalyVmsDriverCallResult =
  | {
      kind: 'http';
      status: number;
      body: unknown;
    }
  | {
      kind: 'network_error';
      message: string;
    };
