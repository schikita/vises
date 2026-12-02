import { fillDateField } from '../../italy-vms-fill/utils/fill-date-field.utils';
import {
  activateSelectOption,
  matchSelectOption,
  readSelectOptions,
} from '../../italy-vms-fill/utils/fill-select-field.utils';
import { fillTextField } from '../../italy-vms-fill/utils/fill-text-field.utils';
import { ITALY_VMS_SELECTORS } from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
  ITALY_VMS_RESIDENCE_ADVANCE_TIMEOUT_MS,
  ITALY_VMS_RESIDENCE_FORM_TIMEOUT_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type {
  ItalyVmsResidenceDateInput,
  ItalyVmsResidenceHostType,
  ItalyVmsResidenceHotelInput,
  ItalyVmsResidenceInput,
  ItalyVmsResidenceInvitationInput,
} from '../types/italy-vms-workflow-residence.types';

const pause = async (page: ItalyVmsPatchrightPage): Promise<void> => {
  await page.waitForTimeout(ITALY_VMS_POLL_INTERVAL_MS);
};

const isLocatorVisible = async (
  locator: ItalyVmsPatchrightLocator,
): Promise<boolean> => {
  try {
    const count = await locator.count();
    if (count < 1) {
      return false;
    }
    return await locator.isVisible();
  } catch {
    return false;
  }
};

const formatResidenceDateKeys = (date: ItalyVmsResidenceDateInput): string => {
  const day = String(date.day).padStart(2, '0');
  const month = String(date.month).padStart(2, '0');
  return `${day}${month}${String(date.year)}`;
};

const typeResidenceDate = async (
  page: ItalyVmsPatchrightPage,
  selector: string,
  date: ItalyVmsResidenceDateInput,
): Promise<void> => {
  await fillDateField(
    page.locator(selector),
    formatResidenceDateKeys(date),
  );
};

const residenceSelectionReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const invitationVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.hostTypeInvitation),
  );
  if (invitationVisible) {
    return true;
  }
  const hotelVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.hostTypeHotel),
  );
  if (hotelVisible) {
    return true;
  }
  return isLocatorVisible(page.locator(ITALY_VMS_SELECTORS.residenceCurrent));
};

export const waitForItalyVmsResidenceSelection = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_RESIDENCE_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await residenceSelectionReady(page)) {
      return true;
    }
    await pause(page);
  }
  return residenceSelectionReady(page);
};

export const selectItalyVmsResidenceHostType = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<void> => {
  const selector =
    hostType === 'invitation'
      ? ITALY_VMS_SELECTORS.hostTypeInvitation
      : ITALY_VMS_SELECTORS.hostTypeHotel;
  await page.locator(selector).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
};

const invitationFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const givenNameVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.invitationGivenName),
  );
  if (givenNameVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.invitationProvince),
  );
};

const hotelFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const nameVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.hotelName),
  );
  if (nameVisible) {
    return true;
  }
  return isLocatorVisible(page.locator(ITALY_VMS_SELECTORS.hotelPhone));
};

const residenceBranchFormReady = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<boolean> => {
  if (hostType === 'invitation') {
    return invitationFormReady(page);
  }
  return hotelFormReady(page);
};

export const waitForItalyVmsResidenceBranchForm = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_RESIDENCE_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await residenceBranchFormReady(page, hostType)) {
      return true;
    }
    await pause(page);
  }
  return residenceBranchFormReady(page, hostType);
};

const fillInvitation = async (
  page: ItalyVmsPatchrightPage,
  invitation: ItalyVmsResidenceInvitationInput,
): Promise<void> => {
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationGivenName),
    invitation.givenName,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationSurname),
    invitation.surname,
  );
  await typeResidenceDate(
    page,
    ITALY_VMS_SELECTORS.invitationBirthDate,
    invitation.birthDate,
  );

  const provinceSelect = page.locator(ITALY_VMS_SELECTORS.invitationProvince);
  const provinceOptions = await readSelectOptions(provinceSelect);
  const matchedProvince = matchSelectOption(
    provinceOptions,
    invitation.province,
    'province',
  );
  await activateSelectOption(provinceSelect, provinceOptions, matchedProvince);

  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationPostalCode),
    invitation.postalCode,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationCity),
    invitation.city,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationAddress),
    invitation.address,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationPhone),
    invitation.phone,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.invitationEmail),
    invitation.email,
  );
};

const fillHotel = async (
  page: ItalyVmsPatchrightPage,
  hotel: ItalyVmsResidenceHotelInput,
): Promise<void> => {
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelName),
    hotel.name,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelPostalCode),
    hotel.postalCode,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelCity),
    hotel.city,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelStreet),
    hotel.street,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelBuilding),
    hotel.building,
  );
  await fillTextField(
    page.locator(ITALY_VMS_SELECTORS.hotelPhone),
    hotel.phone,
  );
};

export const fillItalyVmsResidence = async (
  page: ItalyVmsPatchrightPage,
  residence: ItalyVmsResidenceInput,
): Promise<void> => {
  if (residence.hostType === 'invitation') {
    const invitation = residence.invitation;
    if (invitation === undefined) {
      throw new Error('Residence invitation payload is missing');
    }
    await fillInvitation(page, invitation);
    return;
  }
  const hotel = residence.hotel;
  if (hotel === undefined) {
    throw new Error('Residence hotel payload is missing');
  }
  await fillHotel(page, hotel);
};

const residenceBranchMarkersGone = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<boolean> => {
  if (hostType === 'invitation') {
    const givenNameVisible = await isLocatorVisible(
      page.locator(ITALY_VMS_SELECTORS.invitationGivenName),
    );
    return !givenNameVisible;
  }
  const hotelNameVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.hotelName),
  );
  return !hotelNameVisible;
};

const residenceAdvanced = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<boolean> => {
  const expensesVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesCurrent),
  );
  if (expensesVisible) {
    return true;
  }
  return residenceBranchMarkersGone(page, hostType);
};

export const waitForItalyVmsResidenceAdvanced = async (
  page: ItalyVmsPatchrightPage,
  hostType: ItalyVmsResidenceHostType,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_RESIDENCE_ADVANCE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await residenceAdvanced(page, hostType)) {
      return true;
    }
    await pause(page);
  }
  return residenceAdvanced(page, hostType);
};
