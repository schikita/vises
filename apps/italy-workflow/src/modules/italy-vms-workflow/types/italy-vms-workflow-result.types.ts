import type {
  ItalyVmsOptionMismatch,
  ItalyVmsSelectField,
  ItalyVmsSelectOption,
} from '../../italy-vms-fill/types/italy-vms-fill-select.types';
import type { ItalyVmsApplicantOutcomeInput } from './italy-vms-workflow-applicant-outcome.types';
import type { ItalyVmsPassportInput } from './italy-vms-workflow-passport.types';
import type { ItalyVmsResidenceInput } from './italy-vms-workflow-residence.types';
import type { ItalyVmsTripDataInput } from './italy-vms-workflow-trip-data.types';

export type {
  ItalyVmsOptionMismatch,
  ItalyVmsSelectField,
  ItalyVmsSelectOption,
};

export type ItalyVmsBrowserFailure = {
  kind: 'italy-vms-browser-failure';
  message: string;
};

export type ItalyVmsWorkflowInput = {
  formUrl: string;
  visaCenter: string;
  visaType: string;
  applicantCount: number;
  passport: ItalyVmsPassportInput;
  tripData: ItalyVmsTripDataInput;
  residence: ItalyVmsResidenceInput;
  applicantOutcome: ItalyVmsApplicantOutcomeInput;
};

export type ItalyVmsWorkflowResult = {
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
