export type ItalyVmsResidenceHostType = 'invitation' | 'hotel';

export type ItalyVmsResidenceDateInput = {
  day: number;
  month: number;
  year: number;
};

export type ItalyVmsResidenceInvitationInput = {
  givenName: string;
  surname: string;
  birthDate: ItalyVmsResidenceDateInput;
  province: string;
  postalCode: string;
  city: string;
  address: string;
  phone: string;
  email: string;
};

export type ItalyVmsResidenceHotelInput = {
  name: string;
  postalCode: string;
  city: string;
  street: string;
  building: string;
  phone: string;
};

export type ItalyVmsResidenceInput = {
  hostType: ItalyVmsResidenceHostType;
  invitation?: ItalyVmsResidenceInvitationInput;
  hotel?: ItalyVmsResidenceHotelInput;
};
