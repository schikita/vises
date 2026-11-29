import {
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsString,
  ValidateIf,
} from 'class-validator';

export class StartFormApplicantOutcomeDto {
  @IsIn(['applicant', 'invitingParty', 'otherSponsor'])
  paidBy: 'applicant' | 'invitingParty' | 'otherSponsor';

  @ValidateIf(
    (outcome: StartFormApplicantOutcomeDto): boolean =>
      outcome.paidBy === 'applicant',
  )
  @IsDefined()
  @IsIn([
    'cash',
    'travelersChecks',
    'creditCard',
    'prepaidLodging',
    'prepaidTransport',
    'other',
  ])
  means?:
    | 'cash'
    | 'travelersChecks'
    | 'creditCard'
    | 'prepaidLodging'
    | 'prepaidTransport'
    | 'other';

  @ValidateIf(
    (outcome: StartFormApplicantOutcomeDto): boolean =>
      outcome.paidBy === 'invitingParty' || outcome.paidBy === 'otherSponsor',
  )
  @IsDefined()
  @IsIn(['cash', 'allExpenses', 'transport', 'lodging', 'other'])
  sponsorMeans?: 'cash' | 'allExpenses' | 'transport' | 'lodging' | 'other';

  @ValidateIf(
    (outcome: StartFormApplicantOutcomeDto): boolean =>
      outcome.paidBy === 'otherSponsor',
  )
  @IsDefined()
  @IsString()
  @IsNotEmpty()
  otherSponsorName?: string;
}
