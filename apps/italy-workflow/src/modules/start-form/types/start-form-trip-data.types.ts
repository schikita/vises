export type ItalyVmsVisaEntries = 0 | 1 | 2;

export type ItalyVmsKinshipDegree = 0 | 1 | 2 | 3 | 4;

export type ItalyVmsTripDataDateInput = {
  day: number;
  month: number;
  year: number;
};

export type ItalyVmsTripDataInput = {
  firstEntryCountry: string;
  visaEntries: ItalyVmsVisaEntries;
  tripStart: ItalyVmsTripDataDateInput;
  tripEnd: ItalyVmsTripDataDateInput;
  fingerprintsLastFiveYears: boolean;
  kinshipDegree: ItalyVmsKinshipDegree;
};

export type ItalyVmsTripDataFilledDates = {
  appsDate: string;
  appfDate: string;
};
