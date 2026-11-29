import { Logger } from '@nestjs/common';
import {
  ITALY_VMS_APPLICANT_MEANS_FORM_MESSAGE,
  ITALY_VMS_APPLICANT_OUTCOME_BRANCH_PAYLOAD_MESSAGE,
  ITALY_VMS_APPLICANT_OUTCOME_FORM_MESSAGE,
  ITALY_VMS_APPLICANTS_LIST_BUTTON_MESSAGE,
  ITALY_VMS_ARRANGE_ORDER_BUTTON_MESSAGE,
  ITALY_VMS_ARRANGEMENT_FORM_MESSAGE,
  ITALY_VMS_ARRANGEMENT_STEP_MESSAGE,
  ITALY_VMS_CONTRACT_DATA_FORM_MESSAGE,
  ITALY_VMS_CONTRACT_DATA_STEP_MESSAGE,
  ITALY_VMS_EMAIL_ADDRESS_MISMATCH_MESSAGE,
  ITALY_VMS_OCCUPATION_FIELD_MESSAGE,
  ITALY_VMS_OTHER_SPONSOR_FORM_MESSAGE,
  ITALY_VMS_PASSPORT_FORM_MESSAGE,
  ITALY_VMS_PASSPORT_STEP_MESSAGE,
  ITALY_VMS_PATCHRIGHT_INSTALL_HINT,
  ITALY_VMS_RESIDENCE_FORM_MESSAGE,
  ITALY_VMS_RESIDENCE_SELECTION_MESSAGE,
  ITALY_VMS_RESIDENCE_STEP_MESSAGE,
  ITALY_VMS_SELECTORS,
  ITALY_VMS_SPONSOR_MEANS_FORM_MESSAGE,
  ITALY_VMS_TRIP_DATA_FORM_MESSAGE,
  ITALY_VMS_TRIP_DATA_STEP_MESSAGE,
  ITALY_VMS_TRIP_DATE_VALUE,
} from '../constants/start-form-selectors.constants';
import {
  ITALY_VMS_EMAIL_STEP_TIMEOUT_MS,
  ITALY_VMS_LAUNCH_TIMEOUT_MS,
} from '../constants/start-form-timing.constants';
import type {
  ItalyVmsPatchrightBrowser,
  ItalyVmsPatchrightModule,
  ItalyVmsPatchrightPage,
} from '../types/patchright-surface.types';
import type {
  ItalyVmsBrowserFailure,
  ItalyVmsSelectOption,
  ItalyVmsStartFormInput,
  ItalyVmsStartFormResult,
} from '../types/start-form-result.types';
import {
  activateSelectOption,
  matchSelectOption,
  readSelectOptions,
  typeIntoField,
} from './italy-vms-input.utils';
import {
  acceptMailTmNotice,
  clickMailTmBack,
  openFirstInboxMessage,
  openMailTmPage,
  readMailboxAddress,
  readMailboxConfirmationCode,
} from './mail-tm.utils';
import {
  attachItalyVmsDialogCollector,
  attachItalyVmsPageErrorCollector,
  clickControl,
  clickNextButton,
  installItalyVmsPageErrorProbe,
  openItalyVmsForm,
  readItalyVmsControlText,
  readItalyVmsPageErrorProbe,
  readItalyVmsValidationErrors,
  readPageTitle,
  readPageUrl,
  waitForItalyVmsAnyControlVisible,
  waitForVisaTypeOptions,
  waitForVisibleControl,
} from './italy-vms-page.utils';
import {
  fillItalyVmsEmployer,
  fillItalyVmsOccupation,
  fillItalyVmsPassport,
  formatItalyVmsPassportDate,
  openItalyVmsNextApplicant,
  waitForItalyVmsOccupationField,
  waitForItalyVmsPassportAdvanced,
  waitForItalyVmsPassportForm,
} from './italy-vms-passport.utils';
import {
  fillItalyVmsTripDate,
  waitForItalyVmsTripDateFields,
  waitForItalyVmsTripDatesAdvanced,
} from './italy-vms-trip-dates.utils';
import {
  fillItalyVmsTripData,
  formatItalyVmsTripDataDate,
  waitForItalyVmsTripDataAdvanced,
  waitForItalyVmsTripDataForm,
} from './italy-vms-trip-data.utils';
import {
  fillItalyVmsOtherSponsorName,
  selectItalyVmsApplicantMeans,
  selectItalyVmsApplicantOutcomePaidBy,
  selectItalyVmsSponsorMeans,
  waitForItalyVmsApplicantMeansForm,
  waitForItalyVmsApplicantOutcomeForm,
  waitForItalyVmsOtherSponsorForm,
  waitForItalyVmsSponsorMeansForm,
} from './italy-vms-applicant-outcome.utils';
import {
  openItalyVmsArrangeOrder,
  selectItalyVmsArrangementPerson,
  waitForItalyVmsArrangeOrderButton,
  waitForItalyVmsArrangementAdvanced,
  waitForItalyVmsArrangementForm,
} from './italy-vms-arrangement.utils';
import {
  fillItalyVmsContractData,
  waitForItalyVmsContractDataAdvanced,
  waitForItalyVmsContractDataForm,
} from './italy-vms-contract-data.utils';
import {
  fillItalyVmsResidence,
  selectItalyVmsResidenceHostType,
  waitForItalyVmsResidenceAdvanced,
  waitForItalyVmsResidenceBranchForm,
  waitForItalyVmsResidenceSelection,
} from './italy-vms-residence.utils';

const logger = new Logger('ItalyVmsStartForm');

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isItalyVmsPatchrightModule = (
  value: unknown,
): value is ItalyVmsPatchrightModule => {
  if (!isPlainRecord(value)) {
    return false;
  }
  const chromium = value.chromium;
  if (!isPlainRecord(chromium)) {
    return false;
  }
  return typeof chromium.launch === 'function';
};

const resolvePatchrightModule = (imported: unknown): ItalyVmsPatchrightModule => {
  if (isItalyVmsPatchrightModule(imported)) {
    return imported;
  }
  if (isPlainRecord(imported) && isItalyVmsPatchrightModule(imported.default)) {
    return imported.default;
  }
  throw new Error('Patchright module did not expose chromium.launch');
};

export const isItalyVmsBrowserFailure = (
  value: unknown,
): value is ItalyVmsBrowserFailure => {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value.kind === 'italy-vms-browser-failure' && typeof value.message === 'string'
  );
};

export const launchItalyVmsBrowser = async (
  headed: boolean,
): Promise<ItalyVmsPatchrightBrowser> => {
  try {
    const imported: unknown = await import('patchright');
    const patchright = resolvePatchrightModule(imported);
    return await patchright.chromium.launch({
      headless: !headed,
      channel: 'chrome',
      timeout: ITALY_VMS_LAUNCH_TIMEOUT_MS,
    });
  } catch (error: unknown) {
    const detail =
      error instanceof Error ? error.message : 'Browser launch failed';
    const failure: ItalyVmsBrowserFailure = {
      kind: 'italy-vms-browser-failure',
      message: `Browser launch failed (${ITALY_VMS_PATCHRIGHT_INSTALL_HINT}): ${detail}`,
    };
    throw failure;
  }
};

export const closeItalyVmsBrowser = async (
  browser: ItalyVmsPatchrightBrowser | undefined,
): Promise<void> => {
  if (browser === undefined) {
    return;
  }
  try {
    await browser.close();
  } catch {
    return;
  }
};

const toStartFormResult = async (
  page: ItalyVmsPatchrightPage,
  input: ItalyVmsStartFormInput,
  selectedCenter: ItalyVmsSelectOption,
  selectedVisaType: ItalyVmsSelectOption,
  mailboxAddress: string,
  advanced: boolean,
  validationErrors: readonly string[],
): Promise<ItalyVmsStartFormResult> => {
  logger.log(`phase=outcome advanced=${advanced}`);
  return {
    advanced,
    startUrl: input.formUrl,
    finalUrl: readPageUrl(page),
    pageTitle: await readPageTitle(page),
    selectedCenter,
    selectedVisaType,
    applicantCount: input.applicantCount,
    mailboxAddress,
    validationErrors: [...validationErrors],
  };
};

export const runItalyVmsStartForm = async (
  page: ItalyVmsPatchrightPage,
  mailPage: ItalyVmsPatchrightPage,
  input: ItalyVmsStartFormInput,
): Promise<ItalyVmsStartFormResult> => {
  const dialogMessages: string[] = [];
  const pageErrors: string[] = [];
  attachItalyVmsDialogCollector(page, dialogMessages);
  attachItalyVmsPageErrorCollector(page, pageErrors);
  await installItalyVmsPageErrorProbe(page);

  logger.log('phase=navigate');
  await openItalyVmsForm(page, input.formUrl);

  logger.log('phase=mail-open');
  await mailPage.bringToFront();
  await openMailTmPage(mailPage);
  logger.log('phase=mail-notice');
  await acceptMailTmNotice(mailPage);
  const mailboxAddress = await readMailboxAddress(mailPage);
  logger.log('phase=mail-address-ready');
  await page.bringToFront();

  const centerSelect = await waitForVisibleControl(
    page,
    ITALY_VMS_SELECTORS.center,
  );
  const centerOptions = await readSelectOptions(centerSelect);
  const selectedCenter = matchSelectOption(
    centerOptions,
    input.visaCenter,
    'visaCenter',
  );
  logger.log(`phase=center-select value=${selectedCenter.value}`);
  await activateSelectOption(centerSelect, centerOptions, selectedCenter);

  logger.log('phase=visa-type-wait');
  const visaOptions = await waitForVisaTypeOptions(page, selectedCenter.value);
  const visaSelect = page.locator(ITALY_VMS_SELECTORS.visaType);
  const selectedVisaType = matchSelectOption(
    visaOptions,
    input.visaType,
    'visaType',
  );
  logger.log(`phase=visa-type-select value=${selectedVisaType.value}`);
  await activateSelectOption(visaSelect, visaOptions, selectedVisaType);

  logger.log('phase=type-applicant-count');
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.applicantCount),
    String(input.applicantCount),
  );
  logger.log('phase=type-email');
  await typeIntoField(page.locator(ITALY_VMS_SELECTORS.email), mailboxAddress);
  await typeIntoField(
    page.locator(ITALY_VMS_SELECTORS.emailCheck),
    mailboxAddress,
  );

  logger.log('phase=checkboxes');
  await clickControl(page, ITALY_VMS_SELECTORS.personalInfo);
  await clickControl(page, ITALY_VMS_SELECTORS.mobileInfo);

  logger.log('phase=next');
  let pageErrorsBeforeNext = pageErrors.length;
  let probeBeforeNext = await readItalyVmsPageErrorProbe(page);
  await clickNextButton(page);

  const consentSelectors = [
    ITALY_VMS_SELECTORS.checkEmailCode,
    ITALY_VMS_SELECTORS.prepayValid,
    ITALY_VMS_SELECTORS.processAccept,
    ITALY_VMS_SELECTORS.centerAccept,
    ITALY_VMS_SELECTORS.startDate,
  ] as const;
  let emailStepVisible = false;
  let dateStepVisible = false;
  let consentClicks = 0;
  while (consentClicks <= 3) {
    const gate = await waitForItalyVmsAnyControlVisible(
      page,
      consentSelectors,
      ITALY_VMS_EMAIL_STEP_TIMEOUT_MS,
    );
    if (gate === ITALY_VMS_SELECTORS.checkEmailCode) {
      emailStepVisible = true;
      break;
    }
    if (gate === ITALY_VMS_SELECTORS.startDate) {
      dateStepVisible = true;
      break;
    }
    if (consentClicks === 3 || gate === undefined) {
      break;
    }
    if (gate === ITALY_VMS_SELECTORS.prepayValid) {
      logger.log('phase=prepay-next');
      await clickControl(page, ITALY_VMS_SELECTORS.prepayValid);
    } else if (gate === ITALY_VMS_SELECTORS.processAccept) {
      logger.log('phase=process-accept-next');
      await clickControl(page, ITALY_VMS_SELECTORS.processAccept);
    } else if (gate === ITALY_VMS_SELECTORS.centerAccept) {
      logger.log('phase=center-accept-next');
      await clickControl(page, ITALY_VMS_SELECTORS.centerAccept);
    } else {
      break;
    }
    pageErrorsBeforeNext = pageErrors.length;
    probeBeforeNext = await readItalyVmsPageErrorProbe(page);
    await clickNextButton(page);
    consentClicks += 1;
  }

  if (emailStepVisible) {
    const shownAddress = await readItalyVmsControlText(
      page,
      ITALY_VMS_SELECTORS.checkEmail,
    );
    if (shownAddress !== mailboxAddress) {
      throw new Error(ITALY_VMS_EMAIL_ADDRESS_MISMATCH_MESSAGE);
    }

    await mailPage.bringToFront();
    await openFirstInboxMessage(mailPage);
    const confirmationCode = await readMailboxConfirmationCode(mailPage);
    logger.log('phase=mail-code-ready');
    await clickMailTmBack(mailPage);
    await page.bringToFront();

    logger.log('phase=type-otp');
    await typeIntoField(
      page.locator(ITALY_VMS_SELECTORS.checkEmailCode),
      confirmationCode,
    );
    pageErrorsBeforeNext = pageErrors.length;
    probeBeforeNext = await readItalyVmsPageErrorProbe(page);
    await clickNextButton(page);
  }

  if (!emailStepVisible && !dateStepVisible) {
    const validationErrors = await readItalyVmsValidationErrors(
      page,
      dialogMessages,
      pageErrors,
      pageErrorsBeforeNext,
      probeBeforeNext,
    );
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      validationErrors,
    );
  }

  const datesReady = await waitForItalyVmsTripDateFields(page);
  if (!datesReady) {
    const validationErrors = await readItalyVmsValidationErrors(
      page,
      dialogMessages,
      pageErrors,
      pageErrorsBeforeNext,
      probeBeforeNext,
    );
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      validationErrors,
    );
  }

  logger.log('phase=trip-date-start');
  const startValue = await fillItalyVmsTripDate(
    page,
    ITALY_VMS_SELECTORS.startDate,
  );
  const endValue = await fillItalyVmsTripDate(
    page,
    ITALY_VMS_SELECTORS.endDate,
  );
  logger.log(`phase=trip-date-end s_date=${startValue} f_date=${endValue}`);

  const fieldValues = [`s_date=${startValue}`, `f_date=${endValue}`];
  if (
    startValue !== ITALY_VMS_TRIP_DATE_VALUE ||
    endValue !== ITALY_VMS_TRIP_DATE_VALUE
  ) {
    const pageValidation = await readItalyVmsValidationErrors(
      page,
      dialogMessages,
      pageErrors,
      pageErrorsBeforeNext,
      probeBeforeNext,
    );
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [...fieldValues, ...pageValidation],
    );
  }

  logger.log(`phase=trip-dates-next s_date=${startValue} f_date=${endValue}`);
  const pageErrorsBeforeDates = pageErrors.length;
  const probeBeforeDates = await readItalyVmsPageErrorProbe(page);
  await clickNextButton(page);

  const tripDatesAdvanced = await waitForItalyVmsTripDatesAdvanced(page);
  if (!tripDatesAdvanced) {
    const validationErrors = [
      ...fieldValues,
      ...(await readItalyVmsValidationErrors(
        page,
        dialogMessages,
        pageErrors,
        pageErrorsBeforeDates,
        probeBeforeDates,
      )),
    ];
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      validationErrors,
    );
  }

  logger.log('phase=applicants-list-next');
  const openedApplicant = await openItalyVmsNextApplicant(page);
  if (!openedApplicant) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_APPLICANTS_LIST_BUTTON_MESSAGE],
    );
  }

  logger.log('phase=passport-start');
  const passportFormReady = await waitForItalyVmsPassportForm(page);
  if (!passportFormReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_PASSPORT_FORM_MESSAGE],
    );
  }

  const filledDates = await fillItalyVmsPassport(page, input.passport);
  const datesMatch =
    filledDates.birthdate ===
      formatItalyVmsPassportDate(input.passport.birthDate) &&
    filledDates.passdate ===
      formatItalyVmsPassportDate(input.passport.issuedOn) &&
    filledDates.passtill ===
      formatItalyVmsPassportDate(input.passport.validUntil);
  if (!datesMatch) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [
        `birthdate=${filledDates.birthdate}`,
        `passdate=${filledDates.passdate}`,
        `passtill=${filledDates.passtill}`,
      ],
    );
  }

  logger.log('phase=passport-next');
  await clickNextButton(page);
  const passportAdvanced = await waitForItalyVmsPassportAdvanced(page);
  logger.log('phase=passport-end');
  if (!passportAdvanced) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_PASSPORT_STEP_MESSAGE],
    );
  }

  logger.log('phase=occupation-start');
  const occupationReady = await waitForItalyVmsOccupationField(page);
  if (!occupationReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_OCCUPATION_FIELD_MESSAGE],
    );
  }
  await fillItalyVmsOccupation(page, input.passport.occupation);
  logger.log('phase=occupation-end');
  logger.log('phase=employer-start');
  await fillItalyVmsEmployer(page, input.passport);
  logger.log('phase=employer-end');

  logger.log('phase=employer-next');
  await clickNextButton(page);
  const tripDataFormReady = await waitForItalyVmsTripDataForm(page);
  if (!tripDataFormReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_TRIP_DATA_FORM_MESSAGE],
    );
  }

  logger.log('phase=trip-data-start');
  const filledTripDates = await fillItalyVmsTripData(page, input.tripData);
  const tripDatesMatch =
    filledTripDates.appsDate ===
      formatItalyVmsTripDataDate(input.tripData.tripStart) &&
    filledTripDates.appfDate ===
      formatItalyVmsTripDataDate(input.tripData.tripEnd);
  if (!tripDatesMatch) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [
        `apps_date=${filledTripDates.appsDate}`,
        `appf_date=${filledTripDates.appfDate}`,
      ],
    );
  }

  logger.log('phase=trip-data-next');
  await clickNextButton(page);
  const tripDataAdvanced = await waitForItalyVmsTripDataAdvanced(page);
  logger.log('phase=trip-data-end');
  if (!tripDataAdvanced) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_TRIP_DATA_STEP_MESSAGE],
    );
  }

  logger.log('phase=residence-selection-start');
  const residenceSelectionReady = await waitForItalyVmsResidenceSelection(page);
  if (!residenceSelectionReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_RESIDENCE_SELECTION_MESSAGE],
    );
  }

  logger.log(`phase=residence-host-type hostType=${input.residence.hostType}`);
  await selectItalyVmsResidenceHostType(page, input.residence.hostType);
  logger.log('phase=residence-host-type-next');
  await clickNextButton(page);

  logger.log('phase=residence-form-start');
  const residenceFormReady = await waitForItalyVmsResidenceBranchForm(
    page,
    input.residence.hostType,
  );
  if (!residenceFormReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_RESIDENCE_FORM_MESSAGE],
    );
  }

  logger.log(`phase=residence-fill hostType=${input.residence.hostType}`);
  await fillItalyVmsResidence(page, input.residence);
  logger.log('phase=residence-next');
  await clickNextButton(page);
  const residenceAdvanced = await waitForItalyVmsResidenceAdvanced(
    page,
    input.residence.hostType,
  );
  logger.log('phase=residence-end');
  if (!residenceAdvanced) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_RESIDENCE_STEP_MESSAGE],
    );
  }

  logger.log('phase=applicant-outcome-start');
  const applicantOutcomeReady = await waitForItalyVmsApplicantOutcomeForm(page);
  if (!applicantOutcomeReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_APPLICANT_OUTCOME_FORM_MESSAGE],
    );
  }

  logger.log(
    `phase=applicant-outcome-select paidBy=${input.applicantOutcome.paidBy}`,
  );
  await selectItalyVmsApplicantOutcomePaidBy(
    page,
    input.applicantOutcome.paidBy,
  );
  logger.log('phase=applicant-outcome-next');
  await clickNextButton(page);

  if (input.applicantOutcome.paidBy === 'applicant') {
    const means = input.applicantOutcome.means;
    if (means === undefined) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_APPLICANT_OUTCOME_BRANCH_PAYLOAD_MESSAGE],
      );
    }
    logger.log('phase=applicant-outcome-means-wait');
    const meansReady = await waitForItalyVmsApplicantMeansForm(page);
    if (!meansReady) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_APPLICANT_MEANS_FORM_MESSAGE],
      );
    }
    logger.log(`phase=applicant-outcome-means-select means=${means}`);
    await selectItalyVmsApplicantMeans(page, means);
    logger.log('phase=applicant-outcome-means-next');
    await clickNextButton(page);
  } else if (input.applicantOutcome.paidBy === 'invitingParty') {
    const sponsorMeans = input.applicantOutcome.sponsorMeans;
    if (sponsorMeans === undefined) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_APPLICANT_OUTCOME_BRANCH_PAYLOAD_MESSAGE],
      );
    }
    logger.log('phase=applicant-outcome-sponsor-means-wait');
    const sponsorMeansReady = await waitForItalyVmsSponsorMeansForm(page);
    if (!sponsorMeansReady) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_SPONSOR_MEANS_FORM_MESSAGE],
      );
    }
    logger.log(
      `phase=applicant-outcome-sponsor-means-select sponsorMeans=${sponsorMeans}`,
    );
    await selectItalyVmsSponsorMeans(page, sponsorMeans);
    logger.log('phase=applicant-outcome-sponsor-means-next');
    await clickNextButton(page);
  } else {
    const otherSponsorName = input.applicantOutcome.otherSponsorName;
    const sponsorMeans = input.applicantOutcome.sponsorMeans;
    if (otherSponsorName === undefined || sponsorMeans === undefined) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_APPLICANT_OUTCOME_BRANCH_PAYLOAD_MESSAGE],
      );
    }
    logger.log('phase=applicant-outcome-other-sponsor-wait');
    const otherSponsorReady = await waitForItalyVmsOtherSponsorForm(page);
    if (!otherSponsorReady) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_OTHER_SPONSOR_FORM_MESSAGE],
      );
    }
    logger.log('phase=applicant-outcome-other-sponsor-fill');
    await fillItalyVmsOtherSponsorName(page, otherSponsorName);
    logger.log('phase=applicant-outcome-other-sponsor-next');
    await clickNextButton(page);
    logger.log('phase=applicant-outcome-sponsor-means-wait');
    const sponsorMeansReady = await waitForItalyVmsSponsorMeansForm(page);
    if (!sponsorMeansReady) {
      return toStartFormResult(
        page,
        input,
        selectedCenter,
        selectedVisaType,
        mailboxAddress,
        false,
        [ITALY_VMS_SPONSOR_MEANS_FORM_MESSAGE],
      );
    }
    logger.log(
      `phase=applicant-outcome-sponsor-means-select sponsorMeans=${sponsorMeans}`,
    );
    await selectItalyVmsSponsorMeans(page, sponsorMeans);
    logger.log('phase=applicant-outcome-sponsor-means-next');
    await clickNextButton(page);
  }

  logger.log('phase=applicant-outcome-end');
  logger.log('phase=arrangement-list-wait');
  const arrangeOrderReady = await waitForItalyVmsArrangeOrderButton(page);
  if (!arrangeOrderReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_ARRANGE_ORDER_BUTTON_MESSAGE],
    );
  }
  logger.log('phase=arrangement-list-ready');
  await openItalyVmsArrangeOrder(page);
  logger.log('phase=arrangement-open');

  const arrangementFormReady = await waitForItalyVmsArrangementForm(page);
  if (!arrangementFormReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_ARRANGEMENT_FORM_MESSAGE],
    );
  }
  logger.log('phase=arrangement-visa-text-ready');
  const arrangementPersonError = await selectItalyVmsArrangementPerson(
    page,
    input.passport,
  );
  if (arrangementPersonError !== undefined) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [arrangementPersonError],
    );
  }
  logger.log('phase=arrangement-select');
  logger.log('phase=arrangement-next');
  await clickNextButton(page);
  const arrangementAdvanced = await waitForItalyVmsArrangementAdvanced(page);
  logger.log('phase=arrangement-end');
  if (!arrangementAdvanced) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_ARRANGEMENT_STEP_MESSAGE],
    );
  }

  logger.log('phase=contract-data-ready-wait');
  const contractDataFormReady = await waitForItalyVmsContractDataForm(page);
  if (!contractDataFormReady) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [ITALY_VMS_CONTRACT_DATA_FORM_MESSAGE],
    );
  }

  logger.log('phase=contract-data-fill');
  const contractDataFillError = await fillItalyVmsContractData(
    page,
    input.passport,
  );
  if (contractDataFillError !== undefined) {
    return toStartFormResult(
      page,
      input,
      selectedCenter,
      selectedVisaType,
      mailboxAddress,
      false,
      [contractDataFillError],
    );
  }

  logger.log('phase=contract-data-next');
  await clickNextButton(page);
  const contractDataAdvanced = await waitForItalyVmsContractDataAdvanced(page);
  logger.log('phase=contract-data-end');
  return toStartFormResult(
    page,
    input,
    selectedCenter,
    selectedVisaType,
    mailboxAddress,
    contractDataAdvanced,
    contractDataAdvanced ? [] : [ITALY_VMS_CONTRACT_DATA_STEP_MESSAGE],
  );
};
