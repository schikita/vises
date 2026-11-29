export type ItalyVmsPassportGender = 'male' | 'female';

export type ItalyVmsPassportDateInput = {
  day: number;
  month: number;
  year: number;
};

export type ItalyVmsPassportInput = {
  citizenship: string;
  otherCitizenship?: string;
  surnameRu: string;
  givenNameRu: string;
  patronymicRu?: string;
  birthDate: ItalyVmsPassportDateInput;
  gender: ItalyVmsPassportGender;
  passportNumber: string;
  surnameEn: string;
  givenNameEn: string;
  issuedOn: ItalyVmsPassportDateInput;
  validUntil: ItalyVmsPassportDateInput;
  issuedBy: string;
  childInParentPassport?: boolean;
  homeCity: string;
  homeAddress: string;
  email: string;
  phone: string;
  occupation: string;
  employerName?: string;
  employerPostal?: string;
  employerPhone?: string;
  employerEmail?: string;
  employerCity?: string;
  employerAddress?: string;
  additionalPurpose?: string;
};

export type ItalyVmsPassportFilledDates = {
  birthdate: string;
  passdate: string;
  passtill: string;
};
