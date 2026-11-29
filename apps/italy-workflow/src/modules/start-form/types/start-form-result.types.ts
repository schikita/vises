import type { ItalyVmsApplicantOutcomeInput } from './start-form-applicant-outcome.types';
import type { ItalyVmsPassportInput } from './start-form-passport.types';
import type { ItalyVmsResidenceInput } from './start-form-residence.types';
import type { ItalyVmsTripDataInput } from './start-form-trip-data.types';

export type ItalyVmsSelectOption = {
  value: string;
  label: string;
};

export type ItalyVmsSelectField =
  | 'visaCenter'
  | 'visaType'
  | 'citizenship'
  | 'otherCitizenship'
  | 'issuedBy'
  | 'firstEntryCountry'
  | 'visaEntries'
  | 'province';

export type ItalyVmsOptionMismatch = {
  kind: 'italy-vms-option-mismatch';
  field: ItalyVmsSelectField;
  message: string;
  availableOptions: ItalyVmsSelectOption[];
};

export type ItalyVmsBrowserFailure = {
  kind: 'italy-vms-browser-failure';
  message: string;
};

export type ItalyVmsStartFormInput = {
  formUrl: string;
  visaCenter: string;
  visaType: string;
  applicantCount: number;
  passport: ItalyVmsPassportInput;
  tripData: ItalyVmsTripDataInput;
  residence: ItalyVmsResidenceInput;
  applicantOutcome: ItalyVmsApplicantOutcomeInput;
};

export type ItalyVmsStartFormResult = {
  advanced: boolean;
  startUrl: string;
  finalUrl: string;
  pageTitle: string;
  selectedCenter: ItalyVmsSelectOption;
  selectedVisaType: ItalyVmsSelectOption;
  applicantCount: number;
  mailboxAddress: string;
  validationErrors: string[];
};

export type ItalyVmsPageErrorProbe = {
  count: number;
  message: string;
};
