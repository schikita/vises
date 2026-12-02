export const ITALY_VMS_FILL_DATEPICKER_SELECTORS = {
  popup: '#ui-datepicker-div',
  year: '#ui-datepicker-div select.ui-datepicker-year',
  month: '#ui-datepicker-div select.ui-datepicker-month',
  title: '#ui-datepicker-div .ui-datepicker-title',
  trigger: 'img.ui-datepicker-trigger',
  day: 'td[data-handler="selectDay"]',
  dayAnchor: 'a',
  option: 'option',
} as const;

export const ITALY_VMS_FILL_DATEPICKER_OTHER_MONTH_CLASS =
  'ui-datepicker-other-month';

export const ITALY_VMS_FILL_DATEPICKER_MONTH_LABELS = [
  ['January', 'Jan', 'Январь', 'Янв'],
  ['February', 'Feb', 'Февраль', 'Фев'],
  ['March', 'Mar', 'Март', 'Мар'],
  ['April', 'Apr', 'Апрель', 'Апр'],
  ['May', 'May', 'Май', 'Май'],
  ['June', 'Jun', 'Июнь', 'Июн'],
  ['July', 'Jul', 'Июль', 'Июл'],
  ['August', 'Aug', 'Август', 'Авг'],
  ['September', 'Sep', 'Сентябрь', 'Сен'],
  ['October', 'Oct', 'Октябрь', 'Окт'],
  ['November', 'Nov', 'Ноябрь', 'Ноя'],
  ['December', 'Dec', 'Декабрь', 'Дек'],
] as const;
