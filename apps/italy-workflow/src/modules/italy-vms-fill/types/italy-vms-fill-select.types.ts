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
