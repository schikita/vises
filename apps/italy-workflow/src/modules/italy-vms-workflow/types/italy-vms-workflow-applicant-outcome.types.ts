export type ItalyVmsApplicantOutcomePaidBy =
  | 'applicant'
  | 'invitingParty'
  | 'otherSponsor';

export type ItalyVmsApplicantMeans =
  | 'cash'
  | 'travelersChecks'
  | 'creditCard'
  | 'prepaidLodging'
  | 'prepaidTransport'
  | 'other';

export type ItalyVmsSponsorMeans =
  | 'cash'
  | 'allExpenses'
  | 'transport'
  | 'lodging'
  | 'other';

export type ItalyVmsApplicantOutcomeInput = {
  paidBy: ItalyVmsApplicantOutcomePaidBy;
  means?: ItalyVmsApplicantMeans;
  sponsorMeans?: ItalyVmsSponsorMeans;
  otherSponsorName?: string;
};
