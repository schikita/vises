import { ITALY_VMS_SELECTORS } from '../constants/italy-vms-workflow-selectors.constants';
import {
  ITALY_VMS_ACTION_TIMEOUT_MS,
  ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS,
  ITALY_VMS_POLL_INTERVAL_MS,
} from '../constants/italy-vms-workflow-timing.constants';
import type {
  ItalyVmsApplicantMeans,
  ItalyVmsApplicantOutcomePaidBy,
  ItalyVmsSponsorMeans,
} from '../types/italy-vms-workflow-applicant-outcome.types';
import type {
  ItalyVmsPatchrightLocator,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';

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

const paidBySelector = (paidBy: ItalyVmsApplicantOutcomePaidBy): string => {
  if (paidBy === 'applicant') {
    return ITALY_VMS_SELECTORS.expensesPaidByApplicant;
  }
  if (paidBy === 'invitingParty') {
    return ITALY_VMS_SELECTORS.expensesPaidByInvitingParty;
  }
  return ITALY_VMS_SELECTORS.expensesPaidByOtherSponsor;
};

const applicantMeansSelector = (means: ItalyVmsApplicantMeans): string => {
  if (means === 'cash') {
    return ITALY_VMS_SELECTORS.applicantMeansCash;
  }
  if (means === 'travelersChecks') {
    return ITALY_VMS_SELECTORS.applicantMeansTravelersChecks;
  }
  if (means === 'creditCard') {
    return ITALY_VMS_SELECTORS.applicantMeansCreditCard;
  }
  if (means === 'prepaidLodging') {
    return ITALY_VMS_SELECTORS.applicantMeansPrepaidLodging;
  }
  if (means === 'prepaidTransport') {
    return ITALY_VMS_SELECTORS.applicantMeansPrepaidTransport;
  }
  return ITALY_VMS_SELECTORS.applicantMeansOther;
};

const sponsorMeansSelector = (means: ItalyVmsSponsorMeans): string => {
  if (means === 'cash') {
    return ITALY_VMS_SELECTORS.sponsorMeansCash;
  }
  if (means === 'allExpenses') {
    return ITALY_VMS_SELECTORS.sponsorMeansAllExpenses;
  }
  if (means === 'transport') {
    return ITALY_VMS_SELECTORS.sponsorMeansTransport;
  }
  if (means === 'lodging') {
    return ITALY_VMS_SELECTORS.sponsorMeansLodging;
  }
  return ITALY_VMS_SELECTORS.sponsorMeansOther;
};

const applicantOutcomeFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const expensesVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesCurrent),
  );
  if (expensesVisible) {
    return true;
  }
  const applicantVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesPaidByApplicant),
  );
  if (applicantVisible) {
    return true;
  }
  const invitingPartyVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesPaidByInvitingParty),
  );
  if (invitingPartyVisible) {
    return true;
  }
  const otherSponsorVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesPaidByOtherSponsor),
  );
  if (otherSponsorVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesPaidByGroup),
  );
};

export const waitForItalyVmsApplicantOutcomeForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await applicantOutcomeFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return applicantOutcomeFormReady(page);
};

export const selectItalyVmsApplicantOutcomePaidBy = async (
  page: ItalyVmsPatchrightPage,
  paidBy: ItalyVmsApplicantOutcomePaidBy,
): Promise<void> => {
  await page.locator(paidBySelector(paidBy)).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
};

const applicantMeansFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const cashVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.applicantMeansCash),
  );
  if (cashVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.applicantMeansGroup),
  );
};

export const waitForItalyVmsApplicantMeansForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await applicantMeansFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return applicantMeansFormReady(page);
};

export const selectItalyVmsApplicantMeans = async (
  page: ItalyVmsPatchrightPage,
  means: ItalyVmsApplicantMeans,
): Promise<void> => {
  await page.locator(applicantMeansSelector(means)).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
};

const otherSponsorFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.expensesOtherSponsorName),
  );
};

export const waitForItalyVmsOtherSponsorForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await otherSponsorFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return otherSponsorFormReady(page);
};

export const fillItalyVmsOtherSponsorName = async (
  page: ItalyVmsPatchrightPage,
  otherSponsorName: string,
): Promise<void> => {
  await page.locator(ITALY_VMS_SELECTORS.expensesOtherSponsorName).fill(
    otherSponsorName,
    {
      timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
    },
  );
};

const sponsorMeansFormReady = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const cashVisible = await isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.sponsorMeansCash),
  );
  if (cashVisible) {
    return true;
  }
  return isLocatorVisible(
    page.locator(ITALY_VMS_SELECTORS.sponsorMeansGroup),
  );
};

export const waitForItalyVmsSponsorMeansForm = async (
  page: ItalyVmsPatchrightPage,
): Promise<boolean> => {
  const deadline = Date.now() + ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await sponsorMeansFormReady(page)) {
      return true;
    }
    await pause(page);
  }
  return sponsorMeansFormReady(page);
};

export const selectItalyVmsSponsorMeans = async (
  page: ItalyVmsPatchrightPage,
  sponsorMeans: ItalyVmsSponsorMeans,
): Promise<void> => {
  await page.locator(sponsorMeansSelector(sponsorMeans)).click({
    timeout: ITALY_VMS_ACTION_TIMEOUT_MS,
  });
};
