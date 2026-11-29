# Spec — Italy VMS passport data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Document home | **`docs/sdd/italy-vms-passport-data/`** (authoritative) |
| Spec SoT | this file |
| Status | **APPROVED** |
| Updated | 2026-11-27 |
| Approval | The 2026-11-27 product request is the approval. It says not to stop at a spec. |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Prior spec | `docs/sdd/italy-vms-trip-dates/02-spec.md` remains historical. Its `advanced` meaning stopped when the date fields disappeared. This spec replaces that meaning for the live endpoint. Do not edit that file. |

---

## 1. Goal and scope

### 1.1 Goal

On the existing Italy VMS start-form run, after trip-date **Далее** has left `#s_date` and `#f_date`, click «Следующий заявитель» once, fill the passport-data step with the applicant data on the request, click `#next_button` once, and stop.

### 1.2 In scope

- `apps/italy-workflow` start-form flow only.
- The same Patchright page and the same `POST /api/italy-vms/start-form`.
- A nested `passport` object on that body so the caller can supply the fields. No second route.
- One applicants-list click, one passport form, one passport **Далее**.

### 1.3 Non-goals

| Non-goal | Why |
|----------|-----|
| Pages after passport **Далее** | Recognize that the form moved on. Do not fill them |
| A second HTTP route | The product request forbids it |
| Reading passport data from mail.tm, env, or `packages/contracts` | This app does not import those contracts, and no in-repo caller sends this POST |
| Looping `applicantCount` applicants | The request is one click, then one passport form |
| Changing how `31.12.1900` is entered | Do not reopen the 1900 datepicker design |
| `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*` | No existing contract supplies these fields |
| Database, RabbitMQ, auth, billing, Docker | Unchanged |
| Editing historical Italy SDD folders | Leave them as they are |
| New `*.spec.ts` or `*.test.ts` | Prove it with the HTTP call |

---

## 2. Decisions

| ID | Decision |
|----|----------|
| **DEC-001** | Passport and contact data come from a required nested `passport` object on `POST /api/italy-vms/start-form`. A body without it is HTTP 400. Unknown properties stay HTTP 400. Stay inside `apps/italy-workflow`. |
| **DEC-002** | JSON names are English. The filler maps them to the fixture ids. `email` is typed into `#appemail` and is never the mail.tm address stored in `mailboxAddress`. |
| **DEC-003** | `otherCitizenship`, `patronymicRu`, and `childInParentPassport` are optional. A missing or blank other citizenship leaves `#other_сitizenship` and its widget alone. A missing or blank patronymic clicks `#no_rumname` and does not type `#rumname`. `childInParentPassport: true` clicks `#ischild` once. `false` or omitted leaves `#ischild` alone. |
| **DEC-004** | `applicantCount` still only fills `#num_of_person`. This step clicks «Следующий заявитель» once and fills one passport form, including when `applicantCount` is greater than 1. |
| **DEC-005** | This step starts only after `waitForItalyVmsTripDatesAdvanced` is true. Do not edit `fillItalyVmsTripDate`. If the date step returns without advancing, do not click the applicants-list button. |
| **DEC-006** | Click `#mobile_order_top > input` once only when its `value` contains `Следующий заявитель` and its `onclick` contains `addapp`. Do not click `#mobile_order_bottom`, `#back_button`, or a control whose value contains `Назад` or `Далее`. On the passport page, **Далее** is `#next_button`, not this selector. |
| **DEC-007** | Text fields use the existing `typeIntoField` (`click`, then `pressSequentially`). Fields: `#rulname`, `#rufname`, `#rumname` only when a patronymic is present, `#rupassnum`, `#lname`, `#fname`, `#home_city`, `#fulladdress`, `#appemail`, `#appphone`. If `phone` starts with `+`, type the characters after that one plus and do not type `+`. |
| **DEC-008** | `#сitizenship` and `#passwhere` use `readSelectOptions`, `matchSelectOption`, and `activateSelectOption`. The caller string matches the option `value` exactly or the English label case-insensitively (`THE RUSSIAN FEDERATION` and `the russian federation` both match value `70`). Do not use `selectOption`. The id constants are written with `\u0441` so the first character is U+0441, not Latin `c`. |
| **DEC-009** | When `otherCitizenship` is non-blank, resolve it with `matchSelectOption` against the native `#other_сitizenship` options, click the sibling `.ms-parent button.ms-choice`, then click the `.ms-drop` checkbox whose `value` is the matched option. Do not click `[Select all]`. Do not call `activateSelectOption` on this multiple select. If the checkbox is not checked after the click, fail with the existing unchanged-selection error. When the field is omitted or blank, do not open the widget. |
| **DEC-010** | `#birthdate`, `#passdate`, and `#passtill` are set by clicks, never by typing. Click the input. If `#ui-datepicker-div` is not visible and a sibling `img.ui-datepicker-trigger` is visible, click that trigger once. Then click the year, the month, and the day. Year: click `select.ui-datepicker-year` when it is visible, then click the `option` whose value or text is the year. If the year select is not visible, click `.ui-datepicker-title` once and try the year select again. Month: click `select.ui-datepicker-month`, then the `option` whose value is `month - 1`. If that value is absent, click the option whose label is the English or Russian month name. Day: click the anchor in `td[data-handler="selectDay"][data-year="<year>"][data-month="<month-1>"]` whose text is the day, skipping `ui-datepicker-other-month`. Do not walk `a.ui-datepicker-prev` or `a.ui-datepicker-next`. If the popup never opens, or the year or month or day control cannot be clicked, throw. The message starts with `Passport datepicker`, names the field id, and includes neither the mailbox, the OTP, the passport number, the user email, the phone, nor the names. That error is HTTP 500. |
| **DEC-011** | After the three clicks, `inputValue` must be `ДД.ММ.ГГГГ` with zero-padded day and month (`10`, `10`, `2020` → `10.10.2020`). If it is not, do not type a correction and do not click `#next_button`. Return HTTP 200 `advanced: false` and include `birthdate=<actual>`, `passdate=<actual>`, and `passtill=<actual>` for the fields that were read. |
| **DEC-012** | Click `#gender1` when `gender` is `male` and `#gender2` when `gender` is `female`. The JSON values are those two strings, not an enum and not the Russian labels. |
| **DEC-013** | After the fields in section 3 are done and every date value matches, click `#next_button` once. Do not click `#back_button`. |
| **DEC-014** | `advanced: true` means the passport **Далее** hid `#rulname`, or `td.pr_current[title="Дополнительные данные"]` is visible. Then stop. Do not fill any later control. `advanced: false` when the trip-date step did not advance, the applicants button never showed «Следующий заявитель», the passport form did not appear, a date value did not stick, or `#rulname` is still visible after the click. `validationErrors` must not contain the mailbox, the OTP, the passport number, the user email, the phone, or the names. |
| **DEC-015** | Extend `ItalyVmsSelectField` with `citizenship`, `otherCitizenship`, and `issuedBy`, and accept those values in `isItalyVmsOptionMismatch`. A miss is HTTP 422 with the existing options list. The not-found message names citizenship, other citizenship, or the issuing country. It must not reuse the visa-type message. Do not log the options list. |
| **DEC-016** | Logs may name phases: `phase=applicants-list-next`, `phase=passport-start`, `phase=passport-next`, `phase=passport-end`. They must not include the mailbox address, the OTP, the passport number, the user email, the phone, or the names. `mailboxAddress` stays on the HTTP 200 body and is still not logged. |
| **DEC-017** | New waits live in `start-form-timing.constants.ts`: the applicants-list button, the passport form, and the passport advance each get 20 s. Poll interval stays 250 ms. |

---

## 3. Field order

Fill in this order. Verify the id against the passport fixture before clicking.

| # | JSON | Control | Action |
|---|------|---------|--------|
| 1 | `citizenship` | `#\u0441itizenship` | Click the matching option |
| 2 | `otherCitizenship` | `#other_\u0441itizenship` widget | Click only when non-blank |
| 3 | `surnameRu` | `#rulname` | `typeIntoField` |
| 4 | `givenNameRu` | `#rufname` | `typeIntoField` |
| 5 | `patronymicRu` | `#rumname` or `#no_rumname` | Type, or click the checkbox when blank |
| 6 | `birthDate` | `#birthdate` | Datepicker clicks. Example shape day 10, month 10, year 2020 |
| 7 | `gender` | `#gender1` or `#gender2` | One click |
| 8 | `passportNumber` | `#rupassnum` | `typeIntoField` |
| 9 | `surnameEn` | `#lname` | `typeIntoField` |
| 10 | `givenNameEn` | `#fname` | `typeIntoField` |
| 11 | `issuedOn` | `#passdate` | Datepicker clicks |
| 12 | `validUntil` | `#passtill` | Datepicker clicks |
| 13 | `issuedBy` | `#passwhere` | Click the matching option |
| 14 | `childInParentPassport` | `#ischild` | Click only when `true` |
| 15 | `homeCity` | `#home_city` | `typeIntoField` |
| 16 | `homeAddress` | `#fulladdress` | `typeIntoField` |
| 17 | `email` | `#appemail` | `typeIntoField` of the caller email |
| 18 | `phone` | `#appphone` | `typeIntoField` without a leading `+` |
| 19 | — | `#next_button` | One click, then stop |

`birthDate`, `issuedOn`, and `validUntil` are `{ "day": number, "month": number, "year": number }`. Day is 1–31, month is 1–12, year is 1900–2100. Month `10` is October, which is jQuery UI option value `9`.

---

## 4. Requirements

| ID | Requirement |
|----|-------------|
| **REQ-001** | `POST /api/italy-vms/start-form` requires `visaCenter`, `visaType`, `applicantCount`, and `passport`. Missing `passport` or an unknown property is HTTP 400. |
| **REQ-002** | The run still performs mail.tm, step 1, consents, OTP when `#check_email_code` appears, and the existing trip-date step. Passport work starts only after that step has moved off the date fields (DEC-005). |
| **REQ-003** | The applicants-list button described in DEC-006 is clicked once. Назад is not clicked. |
| **REQ-004** | The passport form is filled in section 3 order from the body. `#appemail` is the body email. |
| **REQ-005** | Selects, the other-citizenship checkbox, gender, `#no_rumname`, and `#ischild` are clicked. Dates are datepicker clicks. Text uses `pressSequentially`. `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, paste, and `insertText` are not used. |
| **REQ-006** | `#next_button` on the passport step is clicked once, and only after the three date values match. The run then stops (DEC-014). |
| **REQ-007** | HTTP 200 `advanced` follows DEC-014. HTTP 422 follows DEC-015. HTTP 500 follows DEC-010 and the existing launch failures. |
| **REQ-008** | Phase logs, thrown messages, `validationErrors`, and HTTP 500 bodies do not contain the mailbox address, the OTP, the passport number, the user email, the phone, or the names. |

---

## 5. HTTP contract

### 5.1 Request

`POST /api/italy-vms/start-form`

```json
{
  "visaCenter": "Москва (Толмачевский)",
  "visaType": "Turismo",
  "applicantCount": 1,
  "passport": {
    "citizenship": "THE RUSSIAN FEDERATION",
    "surnameRu": "Иванов",
    "givenNameRu": "Иван",
    "patronymicRu": "Иванович",
    "birthDate": { "day": 10, "month": 10, "year": 1990 },
    "gender": "male",
    "passportNumber": "650000001",
    "surnameEn": "Ivanov",
    "givenNameEn": "Ivan",
    "issuedOn": { "day": 10, "month": 10, "year": 2020 },
    "validUntil": { "day": 10, "month": 10, "year": 2030 },
    "issuedBy": "THE RUSSIAN FEDERATION",
    "homeCity": "Moscow",
    "homeAddress": "Tverskaya 1",
    "email": "applicant@example.com",
    "phone": "79000000000"
  }
}
```

`passportNumber` `650000001` is the example printed on the fixture, used so the live call has a value. Omit `otherCitizenship` and `childInParentPassport` on this call so those controls stay untouched. A second citizenship and `childInParentPassport: true` are in the contract for callers who send them. `phone` may start with `+`; the typer strips one leading plus.

### 5.2 HTTP 200

The browser finished without a datepicker-control failure and without a select mismatch.

`advanced: true` only after passport **Далее** moved the form off the passport step (DEC-014). Callers that treated `advanced: true` as “the trip-date fields disappeared” now see `advanced: true` only after the passport step. That meaning change is approved by the 2026-11-27 product request.

`advanced: false` when an earlier step never left the date fields, the applicants button was not «Следующий заявитель», a date value did not stick, or the passport fields stayed visible. `mailboxAddress` is still returned when the mailbox was read. The body does not echo `passport`.

### 5.3 HTTP 400

Validation pipe failure: missing `passport`, bad date numbers, `gender` other than `male` or `female`, or unknown properties.

### 5.4 HTTP 422

Citizenship, other citizenship, or issuing-country mismatch (DEC-015), and the existing center or visa-type mismatch. The service log line stays `phase=mismatch status=422` with no option list and no passport fields.

### 5.5 HTTP 500

Existing launch and navigation failures, plus DEC-010 when the passport datepicker does not open or has no clickable year, month, or day. The message starts with `Passport datepicker` and names the field id.

---

## 6. Browser interaction contract

Allowed on this step, using the existing surface:

| Action | Call |
|--------|------|
| Read a button or option | `getAttribute`, `textContent`, `inputValue`, `isVisible`, `isChecked`, `count` |
| Choose a select option | `locator.click` on the select and on the option, then the existing ArrowUp/ArrowDown/Enter fallback for single selects |
| Open the other-citizenship list | `locator.click` on `button.ms-choice`, then on one checkbox |
| Enter text | `typeIntoField` |
| Set a date | `locator.click` on the field, the year option, the month option, and the day anchor |
| Gender and checkboxes | `locator.click` on `#gender1`, `#gender2`, `#no_rumname`, `#ischild` |
| Continue | existing `clickNextButton` |

Forbidden on this step:

- `locator.fill`, `page.fill`
- `selectOption`
- `page.evaluate`, `locator.evaluate`, `page.waitForFunction`
- Paste and `keyboard.insertText`
- Typing into `#birthdate`, `#passdate`, or `#passtill`
- Clicking `#back_button` or Назад
- Filling any control after the passport `#next_button` click

---

## 7. Constraints

| ID | Constraint |
|----|------------|
| **CON-001** | One concern per file. The date DTO, the passport DTO, and the passport input type are separate files. Selectors and messages stay in `start-form-selectors.constants.ts`. Timeouts stay in `start-form-timing.constants.ts`. The fill, the datepicker clicks, and the other-citizenship click share `italy-vms-passport.utils.ts`. No helper functions in the service, the controller, or a type file. No one-file-per-helper split. |
| **CON-002** | No `enum`. No `function` declarations. Every function has an explicit return type. No `any`, `as any`, `as unknown as`, or `!`. Gender is the string union `'male' \| 'female'`. |
| **CON-003** | No new `*.spec.ts`, `*.test.ts`, `*.spec.tsx`, or `*.test.tsx`. |
| **CON-004** | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or the historical Italy SDD folders. |
| **CON-005** | Nest layout stays `src/modules/start-form/`. No new feature module. Straight-line flow: the driver shows applicants click, passport fill, passport **Далее**, then stop. No strategy map and no handler registry. |
| **CON-006** | `lint` stays the package’s existing no-op script. `nest build` is the typecheck. |

---

## 8. Acceptance criteria

| ID | Criterion |
|----|-----------|
| **AC-01** | `GET /api/health` returns 200 `{"ok":true}`. `POST` without `passport` returns HTTP 400. `POST` with the section 5.1 body is accepted by the pipe. |
| **AC-02** | On the accepted POST, the existing trip-date step still runs. Passport work starts only if that step leaves `#s_date` and `#f_date`. The trip-date helper is not rewritten. |
| **AC-03** | When the applicants list is showing, `#mobile_order_top > input` is clicked once and only if its value contains `Следующий заявитель` and its onclick contains `addapp`. Назад is not clicked. |
| **AC-04** | The passport fields are filled in section 3 order by clicks and `pressSequentially`. `#appemail` is `applicant@example.com`, not the mail.tm address. Dates are not typed. |
| **AC-05** | `#next_button` is clicked once after the three date values match. The run does not fill the next page. HTTP 200 `advanced` is true only when `#rulname` is hidden or `Дополнительные данные` is the current progress cell. |
| **AC-06** | If the passport datepicker does not open or cannot click the year, month, or day, the POST returns HTTP 500 and the message starts with `Passport datepicker`. The source contains no typed fallback for those three fields. |
| **AC-07** | A citizenship or issuing-country string that matches nothing is HTTP 422, and the message is not the visa-type message. |
| **AC-08** | Lint and `nest build` exit 0. No new test file exists. Logs and the recorded response do not contain the mailbox local-part, the OTP, the passport number, `applicant@example.com`, the phone, or the names. |

AC-03, AC-04, and AC-05 apply when the trip-date step advances and the live passport datepicker accepts the clicks. If the trip-date step does not leave `#s_date` / `#f_date`, record that blocker and do not change the 1900 design. AC-06 replaces AC-05 when the passport datepicker controls are missing. A run that hits that case is a feature blocker, not a pass of AC-05.

---

## 9. Verification

Start from the repo root. `.env` in `apps/italy-workflow` already exists. Do not commit it. Do not print secrets.

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Then, on port 8102:

1. `GET /api/health` → 200 `{"ok":true}`.
2. `POST /api/italy-vms/start-form` with `visaCenter`, `visaType`, and `applicantCount` only → HTTP 400.
3. `POST /api/italy-vms/start-form` with the section 5.1 body.

Record the status code and the response body. In the notes, keep `advanced`, `validationErrors`, `finalUrl`, `pageTitle`, and the mailbox domain only. Omit the mailbox local-part, the OTP, the passport number, the user email, the phone, and the names. If the service, Chrome, or Italy VMS cannot be reached, or the trip-date step never leaves the date fields, record that blocker. Do not add a test file.
