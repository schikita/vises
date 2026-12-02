export const ITALY_VMS_PAGE_ERROR_ATTRIBUTE = 'data-italy-vms-page-error';

export const ITALY_VMS_PAGE_ERROR_COUNT_ATTRIBUTE = 'data-italy-vms-page-error-count';

export const ITALY_VMS_PAGE_ERROR_PROBE = `window.addEventListener('error', function (event) {
  var root = document.documentElement;
  var count = Number(root.getAttribute('data-italy-vms-page-error-count') || '0') + 1;
  root.setAttribute('data-italy-vms-page-error-count', String(count));
  var previous = root.getAttribute('data-italy-vms-page-error') || '';
  var next = event && event.message ? String(event.message) : '';
  if (!next || previous.indexOf(next) !== -1) {
    return;
  }
  root.setAttribute('data-italy-vms-page-error', previous ? previous + '\\n' + next : next);
});`;

export const ITALY_VMS_SELECTORS = {
  center: '#center',
  visaType: '#vtype',
  applicantCount: '#num_of_person',
  email: '#email',
  emailCheck: '#emailcheck',
  checkEmail: '#check_email',
  checkEmailCode: '#check_email_code',
  prepayValid: '#prepay_valid',
  processAccept: '#process_accept',
  centerAccept: '#center_accept',
  personalInfo: '#pers_info',
  mobileInfo: '#mobil_info',
  nextButton: '#next_button',
  lastError: '#last_error_return',
  visaTypeSpinner: '#tmp_vtype_img',
  validationTip: '.poshytip, .tip-redsimple',
  startDate: '#s_date',
  endDate: '#f_date',
  appList: '#app_list',
  applicantList: '#applist',
  applicantsListButton: '#mobile_order_top > input',
  citizenship: '#\u0441itizenship',
  otherCitizenship: '#other_\u0441itizenship',
  otherCitizenshipParent: '#other_\u0441itizenship + .ms-parent',
  otherCitizenshipChoice: 'button.ms-choice',
  otherCitizenshipCheckbox: '.ms-drop input[type="checkbox"]',
  surnameRu: '#rulname',
  givenNameRu: '#rufname',
  patronymicRu: '#rumname',
  noPatronymic: '#no_rumname',
  birthDate: '#birthdate',
  genderMale: '#gender1',
  genderFemale: '#gender2',
  passportNumber: '#rupassnum',
  surnameEn: '#lname',
  givenNameEn: '#fname',
  issuedOn: '#passdate',
  validUntil: '#passtill',
  issuedBy: '#passwhere',
  childInParentPassport: '#ischild',
  homeCity: '#home_city',
  homeAddress: '#fulladdress',
  applicantEmail: '#appemail',
  applicantPhone: '#appphone',
  occupation: '#workdataText',
  employerName: '#workname',
  employerPostal: '#workpostal',
  employerPhone: '#workphone',
  employerEmail: '#workemail',
  employerCity: '#workcity',
  employerAddress: '#workaddr',
  additionalPurpose: '#add_purpose',
  firstEntryCountry: '#nulla',
  visaEntries: '#visanum',
  tripStart: '#apps_date',
  tripEnd: '#appf_date',
  fingerprintsNo: '#fingers1',
  fingerprintsYes: '#fingers2',
  kinship0: '#femrel1',
  kinship1: '#femrel2',
  kinship2: '#femrel3',
  kinship3: '#femrel4',
  kinship4: '#femrel5',
  additionalDataCurrent: 'td.pr_current[title="Дополнительные данные"]',
  tripDataCurrent: 'td.pr_current[title="Данные о поездке"]',
  residenceCurrent: 'td.pr_current[title="Проживание"]',
  expensesCurrent: 'td.pr_current[title="Расходы"]',
  expensesPaidByApplicant: '#mezziwhom1',
  expensesPaidByInvitingParty: '#mezziwhom2',
  expensesPaidByOtherSponsor: '#mezziwhom3',
  expensesPaidByGroup: '#mezziwhom',
  expensesOtherSponsorName: '#mezziwhomother',
  applicantMeansGroup: '#mezzi',
  applicantMeansCash: '#mezzi1',
  applicantMeansTravelersChecks: '#mezzi2',
  applicantMeansCreditCard: '#mezzi3',
  applicantMeansPrepaidLodging: '#mezzi4',
  applicantMeansPrepaidTransport: '#mezzi5',
  applicantMeansOther: '#mezzi6',
  sponsorMeansGroup: '#sponsor_mezzi',
  sponsorMeansCash: '#sponsor_mezzi1',
  sponsorMeansAllExpenses: '#sponsor_mezzi2',
  sponsorMeansTransport: '#sponsor_mezzi3',
  sponsorMeansLodging: '#sponsor_mezzi4',
  sponsorMeansOther: '#sponsor_mezzi5',
  contractDataCurrent: 'td.pr_current[title="Данные для договора"]',
  contractPassportNumber: '#info_passnum',
  contractIssuedOn: '#info_passdate',
  contractIssuedBy: '#info_rupasswhere',
  contractHomeAddress: '#info_address',
  appointmentDateCurrent: 'td.pr_current[title="Выбор даты записи"]',
  arrangementPersonSelect: '#visa_text',
  hostTypeInvitation: '#hostdatatype1',
  hostTypeHotel: '#hostdatatype2',
  invitationGivenName: '#p_name',
  invitationSurname: '#p_last_name',
  invitationBirthDate: '#p_birthdate',
  invitationProvince: '#p_province',
  invitationPostalCode: '#p_index',
  invitationCity: '#p_city',
  invitationAddress: '#p_adress',
  invitationPhone: '#p_phone',
  invitationEmail: '#p_email',
  hotelName: '#hotel_name',
  hotelPostalCode: '#hotel_postcode',
  hotelCity: '#hotel_city',
  hotelStreet: '#hotel_street',
  hotelBuilding: '#hotel_building',
  hotelPhone: '#hotelphon',
} as const;

export const ITALY_VMS_PATCHRIGHT_INSTALL_HINT = 'npx patchright install chrome';

export const ITALY_VMS_VISA_TYPE_TIMEOUT_MESSAGE =
  'Visa type options did not load on the live page';

export const ITALY_VMS_EMAIL_ADDRESS_MISMATCH_MESSAGE =
  'Email step address did not match the mailbox';

export const ITALY_VMS_TRIP_DATE_VALUE = '31.12.1900';

export const ITALY_VMS_TRIP_DATE_KEYS = '31121900';

export const ITALY_VMS_APPLICANTS_LIST_BUTTON_MESSAGE =
  'Applicants list button was not ready';

export const ITALY_VMS_PASSPORT_FORM_MESSAGE = 'Passport form did not appear';

export const ITALY_VMS_PASSPORT_STEP_MESSAGE = 'Passport step did not advance';

export const ITALY_VMS_OCCUPATION_FIELD_MESSAGE =
  'Occupation field did not appear';

export const ITALY_VMS_TRIP_DATA_FORM_MESSAGE = 'Trip data form did not appear';

export const ITALY_VMS_TRIP_DATA_STEP_MESSAGE = 'Trip data step did not advance';

export const ITALY_VMS_RESIDENCE_SELECTION_MESSAGE =
  'Residence host type selection did not appear';

export const ITALY_VMS_RESIDENCE_FORM_MESSAGE =
  'Residence branch form did not appear';

export const ITALY_VMS_RESIDENCE_STEP_MESSAGE =
  'Residence step did not advance';

export const ITALY_VMS_APPLICANT_OUTCOME_FORM_MESSAGE =
  'Applicant Outcome form did not appear';

export const ITALY_VMS_APPLICANT_MEANS_FORM_MESSAGE =
  'Applicant means form did not appear';

export const ITALY_VMS_OTHER_SPONSOR_FORM_MESSAGE =
  'Other sponsor form did not appear';

export const ITALY_VMS_SPONSOR_MEANS_FORM_MESSAGE =
  'Sponsor means form did not appear';

export const ITALY_VMS_APPLICANT_OUTCOME_STEP_MESSAGE =
  'Applicant Outcome step did not advance';

export const ITALY_VMS_APPLICANT_OUTCOME_BRANCH_PAYLOAD_MESSAGE =
  'Applicant Outcome branch payload is incomplete';

export const ITALY_VMS_ARRANGE_ORDER_LABEL = 'Оформить запись';

export const ITALY_VMS_ARRANGE_ORDER_ACTION = 'tofinish';

export const ITALY_VMS_ARRANGEMENT_PLACEHOLDER_VALUE = '0';

export const ITALY_VMS_ARRANGEMENT_PROXY_VALUE = '-1';

export const ITALY_VMS_ARRANGE_ORDER_BUTTON_MESSAGE =
  'Arrange order button was not ready';

export const ITALY_VMS_ARRANGEMENT_FORM_MESSAGE =
  'Arrangement form did not appear';

export const ITALY_VMS_ARRANGEMENT_PERSON_NOT_FOUND_MESSAGE =
  'Arrangement person was not found on the live page';

export const ITALY_VMS_ARRANGEMENT_PERSON_MULTIPLE_MESSAGE =
  'More than one arrangement person option matched';

export const ITALY_VMS_ARRANGEMENT_STEP_MESSAGE =
  'Arrangement step did not advance';

export const ITALY_VMS_CONTRACT_DATA_FORM_MESSAGE =
  'Contract data form did not appear';

export const ITALY_VMS_CONTRACT_DATA_DATE_MESSAGE =
  'Contract data issue date did not stick';

export const ITALY_VMS_CONTRACT_DATA_STEP_MESSAGE =
  'Contract data step did not advance';

export const ITALY_VMS_OCCUPATION_HINT_VALUES = {
  pensioner: 'PENSIONATO',
  housewife: 'CASALINGA',
  unemployedOrPreschool: 'DISOCCUPATO',
} as const;

export const ITALY_VMS_NEXT_APPLICANT_LABEL = 'Следующий заявитель';

export const ITALY_VMS_NEXT_APPLICANT_ACTION = 'addapp';

export const ITALY_VMS_BACK_LABEL = 'Назад';

export const ITALY_VMS_FORWARD_LABEL = 'Далее';

export const ITALY_VMS_OTHER_CITIZENSHIP_SELECT_ALL =
  'selectAllother_\u0441itizenship';

