# Spec — Italy VMS trip dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Document home | **`docs/sdd/italy-vms-trip-dates/`** (authoritative) |
| Spec SoT | this file |
| Status | **APPROVED** |
| Updated | 2026-11-27 |
| Approval | The 2026-11-27 product request is the approval. It says not to stop at a spec. |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Prior spec | `docs/sdd/italy-vms-email-otp/02-spec.md` remains historical. Its `advanced` meaning stopped at the email step. This spec replaces that meaning for the live endpoint. |

---

## 1. Goal and scope

### 1.1 Goal

On the existing Italy VMS start-form run, when the form shows **Даты поездки**, set `#s_date` and `#f_date` so each field’s visible value is `31.12.1900` by clicking the datepicker, then click `#next_button` once.

### 1.2 In scope

- `apps/italy-workflow` start-form flow only.
- The same Patchright page and the same `POST /api/italy-vms/start-form`.
- Keep the OTP path when `#check_email_code` appears, then fill the date step.
- Fill the date step directly when consent gates land on `#s_date` and `#f_date` without an email-code field.
- Report whether **Далее** on that step moved the form forward.

### 1.3 Non-goals

| Non-goal | Why |
|----------|-----|
| Applicants list, passport, and later pages | Recognize the next page only. Do not fill it |
| A new HTTP route or date fields on the request | The product request forbids both |
| Dates other than `31.12.1900` | Both fields use that fixed visible value |
| `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*` | Caller integration is a later change |
| Database, RabbitMQ, auth, billing, Docker | Unchanged |
| Editing `docs/sdd/italy-vms-start-form/` | Historical |
| Rewriting `docs/sdd/italy-vms-email-otp/` | Historical. A one-line pointer is enough |
| Typing `31.12.1900` when year 1900 cannot be clicked | Record the year range and stop |
| New `*.spec.ts` or `*.test.ts` | Prove it with the HTTP call |

---

## 2. Decisions

| ID | Decision |
|----|----------|
| **DEC-001** | Stay on `POST /api/italy-vms/start-form`. Do not add a route. Do not read dates from the body, from env, or from mail.tm. Both fields must display exactly `31.12.1900`. The example cell next to `пример:` is not the field value. |
| **DEC-002** | The consent watch order is `#check_email_code`, `#prepay_valid`, `#process_accept`, `#center_accept`, then `#s_date`. A visible email-code field still runs the existing OTP path (type the code, click `#next_button`). After that click, wait until `#s_date` and `#f_date` are visible, then fill them. If the email-code field stays visible, return `advanced: false` and do not fill dates. |
| **DEC-003** | If `#s_date` is visible and `#check_email_code` is not, fill the dates on that page. Do not fail only because the email step was skipped. Do not open the inbox in that case. Do not skip OTP when the email-code field does appear. |
| **DEC-004** | Click the date field itself (`#s_date`, then `#f_date`) and press the digit keys `31121900`. The field mask shows `31.12.1900`. Do not open the calendar and do not click `img.ui-datepicker-trigger`. Read the field with `inputValue`. Forbidden: `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, paste, and `insertText`. |
| **DEC-005** | Year 1900 is reached by clicking the controls the open popup actually exposes. If `select.ui-datepicker-year` is visible, read its options with the existing option reader (`getAttribute` / `textContent`). If `1900` is an option value or label, click that option element. If that select is visible and `1900` is not an option, stop. If the popup has no year select, the year and month controls are `a.ui-datepicker-prev` and `a.ui-datepicker-next`. Read `.ui-datepicker-title` (the live run opened on `November 2026`). Click previous until the title is December 1900, then click day 31. Stop when the previous control is disabled (`ui-state-disabled`), when a click leaves the title unchanged, or after 2400 month steps. The title at that stop is the observed year bound. Do not type the date. The thrown message starts with `Trip datepicker cannot select 1900`, includes the opening title, the title at the stop, the step count, and the control names, and includes neither the mailbox address nor the OTP. That error stays HTTP 500. |
| **DEC-006** | After the year is selected, click December on `select.ui-datepicker-month` when that select is visible. Prefer the option whose value is `11` (jQuery UI months are 0-based). If no value is `11`, click the option whose label is `Декабрь` or `December`. Then click the day anchor inside `td[data-handler="selectDay"][data-year="1900"][data-month="11"]` whose text is `31`. If those month or day controls are absent, click the month and day controls the open popup actually shows, still without typing. If the field’s `inputValue` is not exactly `31.12.1900` after those clicks, the click did not stick: do not type a correction and do not click `#next_button`. |
| **DEC-007** | Click `#next_button` once, and only after both `#s_date` and `#f_date` `inputValue` results are exactly `31.12.1900`. Do not click `#back_button`. |
| **DEC-008** | `advanced: true` means that **Далее** hid both date fields, or made `#app_list` or `#applist` visible. `#person` is a hidden input on the applicants page and is not the signal. `advanced: false` with `validationErrors` when the date fields stay visible and those next-step ids are not visible, when the site shows validation text, or when a field value is not `31.12.1900`. Include the actual `s_date` and `f_date` values in `validationErrors` in that last case. Do not put the mailbox address or the OTP in that list. |
| **DEC-009** | Logs may name phases (`phase=trip-date-start`, `phase=trip-date-end`, `phase=trip-dates-next`). They must not include the mailbox address or the OTP. The fixed date `31.12.1900` and a year range may be logged. |
| **DEC-010** | New timeouts live in `start-form-timing.constants.ts`: date fields appear within 20 s, and the date step advances within 20 s. Month-step clicks are not inside that 20 s window. The step cap is 2400 clicks per field, which covers November 2026 back to December 1900 (1511 month steps) with room to spare. Poll interval stays 250 ms for visibility waits only. Do not pause 250 ms between every month click. |

---

## 3. Requirements

| ID | Requirement |
|----|-------------|
| **REQ-001** | `POST /api/italy-vms/start-form` still accepts only `visaCenter`, `visaType`, and `applicantCount`. A body that sends `email` or a date property is HTTP 400. |
| **REQ-002** | The run reaches the date step on the same Italy page. OTP still runs when `#check_email_code` appears (DEC-002). The consent-only Turismo path fills dates without failing for a missing email step (DEC-003). |
| **REQ-003** | Each date is set by clicking the field and pressing the digit keys `31121900` (DEC-004). Both fields display `31.12.1900` before `#next_button` is clicked. |
| **REQ-004** | If the live widget cannot select year 1900, the run stops with HTTP 500 and the message from DEC-005. The response and the verification note record the observed year range and controls. No typed fallback is added. |
| **REQ-005** | After both fields show `31.12.1900`, the run clicks `#next_button` once (DEC-007). |
| **REQ-006** | HTTP 200 `advanced` follows DEC-008. `mailboxAddress` is still returned. The applicants list and passport pages are not filled. |
| **REQ-007** | Phase logs, thrown messages, and HTTP 500 bodies do not contain the mailbox address or the OTP. |
| **REQ-008** | The browser closes after success, a date-step validation result, a year-range failure, and unexpected errors. |

---

## 4. HTTP contract

### 4.1 Request

`POST /api/italy-vms/start-form`

```json
{
  "visaCenter": "Москва (Толмачевский)",
  "visaType": "Turismo",
  "applicantCount": 1
}
```

### 4.2 HTTP 200

The browser attempt finished and the year control could select 1900, or the run returned before the datepicker because an earlier step stayed on screen.

`advanced: true` only after the date-step **Далее** moved the form forward (DEC-008).

`advanced: false` when the date fields remain, the clicked value is not `31.12.1900`, or an earlier step never reached the date fields. `validationErrors` carries the page text and, when a field was read, the actual field values.

`mailboxAddress` is still present when the mailbox was read. Callers that treated `advanced: true` as “the email step disappeared” now see `advanced: true` only after the date step. That meaning change is approved by the 2026-11-27 product request. The JSON field list does not change.

### 4.3 HTTP 400

Unchanged. Validation pipe failure, including unknown properties.

### 4.4 HTTP 422

Unchanged center or visa-type mismatch.

### 4.5 HTTP 500

Unchanged launch, navigation, mailbox, and OTP failures, plus DEC-005 when year 1900 cannot be clicked. The body `message` must not contain the mailbox address or the OTP. It must contain the year range and control names in the DEC-005 case.

---

## 5. Browser interaction contract

Allowed on the date step, in addition to the existing click and read calls:

| Action | Call |
|--------|------|
| Focus the field | `locator.click` on `#s_date` or `#f_date` |
| Enter the date | `pressSequentially` of the digit keys `31121900` |
| Read the field | `inputValue` |
| See the next page | `isVisible` on `#s_date`, `#f_date`, `#app_list`, `#applist` |

Forbidden on the date step:

- `locator.fill`, `page.fill`
- `selectOption`
- `page.evaluate`, `locator.evaluate`, `page.waitForFunction`
- Paste and `keyboard.insertText`
- Clicking `#back_button` or any applicants-list control

---

## 6. Constraints

| ID | Constraint |
|----|------------|
| **CON-001** | One concern per file. Date selectors and the year-range message live in `start-form-selectors.constants.ts`. The fixed date text and the year, month, and day tokens live in that constants file too. Timeouts live in `start-form-timing.constants.ts`. Date click helpers share `italy-vms-trip-dates.utils.ts`. They are not methods on the service and not functions in a type file. |
| **CON-002** | No `enum`. No `function` declarations. Every function has an explicit return type. No `any`, `as any`, `as unknown as`, or `!`. |
| **CON-003** | No new `*.spec.ts`, `*.test.ts`, `*.spec.tsx`, or `*.test.tsx`. |
| **CON-004** | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `docs/sdd/italy-vms-start-form/`. |
| **CON-005** | Nest layout stays `src/modules/start-form/`. No new feature module. |
| **CON-006** | `lint` stays the package’s existing no-op script. `nest build` is the typecheck. |

---

## 7. Acceptance criteria

| ID | Criterion |
|----|-----------|
| **AC-01** | `GET /api/health` returns 200 `{"ok":true}`. `POST` with `visaCenter` `Москва (Толмачевский)`, `visaType` `Turismo`, and `applicantCount` 1, and no email field, is accepted by the pipe. |
| **AC-02** | On that POST, the run reaches `#s_date` and `#f_date`. If `#check_email_code` appears, the OTP is typed and `#next_button` is clicked before the dates are filled. If it does not appear, the dates are still filled. |
| **AC-03** | Both fields’ `inputValue` is exactly `31.12.1900` before the date-step `#next_button` click, and that click happens once. Evidence is a phase log or the HTTP body, without the mailbox local-part or the OTP. |
| **AC-04** | HTTP 200 `advanced` is true only when the date fields are gone or `#app_list` / `#applist` is visible. Otherwise `advanced` is false and `validationErrors` explains the page or the field values. No applicants-list field is filled. |
| **AC-05** | If previous/next clicks stop before December 1900, or a visible year select has no `1900` option, the POST returns HTTP 500. The message contains the opening title, the title where the clicks stopped, the step count, and the control names. The source contains no keyboard fallback that types `31.12.1900`. |
| **AC-06** | Lint and `nest build` exit 0. No new test file exists. Logs for the run do not contain the mailbox address or the OTP. |

AC-03 and AC-04 apply when the widget accepts the clicks. AC-05 replaces them when the year cannot be clicked. A run that hits AC-05 is a feature blocker, not a pass of AC-03.

---

## 8. Verification

Start from the repo root. `.env` in `apps/italy-workflow` already exists. Do not commit it. Do not print secrets.

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Then:

1. `GET http://127.0.0.1:8102/api/health` → 200 `{"ok":true}`.
2. `POST /api/italy-vms/start-form` with `visaCenter` `Москва (Толмачевский)`, `visaType` `Turismo`, `applicantCount` 1, and no email field.

Record the status code, whether both fields showed `31.12.1900` before the click, whether `#next_button` was clicked, and the response body (`advanced`, `validationErrors`, mailbox domain only). Omit the mailbox local-part and the OTP. If the datepicker cannot select 1900, record the year range and the controls that were visible, and do not type the date.

If the service, Chrome, or Italy VMS cannot be reached, record that environment blocker. Do not add a test file.
