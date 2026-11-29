# Target architecture — italy-vms-trip-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Status | **APPROVED** with the spec |
| Spec | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |

## Process boundary

Same Nest process as the start-form, email-OTP, trip-date, and passport work. No new app, no new module, no shared package, no new HTTP route.

| Boundary | Decision |
|----------|----------|
| Package | `@vises/italy-vms-start-form` |
| Path | `apps/italy-workflow` |
| Endpoint | Existing `POST /api/italy-vms/start-form` |
| Trip-data payload | Nested `tripData` object on that same body, sibling to `passport`. Not read from mail.tm, env, or `packages/contracts` |
| State | One HTTP request owns one browser and one context, then closes them |
| Pages | Unchanged: Italy form and `https://mail.tm/` in that context |
| Early trip dates | Unchanged helper (`italy-vms-trip-dates.utils.ts`). This step uses `#apps_date` / `#appf_date`, never `#s_date` / `#f_date` |
| Data stores | None. No TypeORM, no RabbitMQ, no auth |
| Callers | Any HTTP client. `apps/api` is not wired |

## Module layout

Stay inside `apps/italy-workflow/src/modules/start-form/`.

```
dto/start-form-trip-data.dto.ts              new; tripData fields
dto/start-form-passport-date.dto.ts          reused for tripStart/tripEnd (do not duplicate)
dto/start-form-request.dto.ts                adds nested tripData
types/start-form-trip-data.types.ts          new; browser input shape
types/start-form-result.types.ts             tripData on the input; wider select-field union
constants/start-form-selectors.constants.ts  nulla, visanum, apps/appf dates, fingers, femrel, messages
constants/start-form-timing.constants.ts     trip-data form and advance waits
utils/italy-vms-trip-data.utils.ts           new; wait, fill, advance helpers
utils/italy-vms-input.utils.ts               mismatch guard accepts firstEntryCountry and visaEntries
utils/italy-vms-browser.utils.ts             after employer fill, continue into trip data
start-form.service.ts                        pass tripData through; do not log PII
utils/italy-vms-trip-dates.utils.ts          unchanged
types/patchright-surface.types.ts            unchanged; still no fill, selectOption, evaluate
```

`StartFormModule`, the controller, and DI stay as they are. Trip-data helpers are not methods on the service.

## Runtime sequence

1. Launch, mail.tm, center, visa type, applicant count, email, consents, OTP, early trip dates, applicants list, passport, occupation, and employer stay as they are.
2. After `fillItalyVmsEmployer`, log `phase=employer-next`, click `#next_button` once via the existing `clickNextButton`.
3. Wait until `#nulla` is visible, or until `td.pr_current[title="Данные о поездке"]` is visible (20 s, poll 250 ms).
4. Fill the trip-data form in the spec order from `input.tripData`. Selects use `readSelectOptions` / `matchSelectOption` / `activateSelectOption`. Trip dates: read `#apps_date` / `#appf_date`; if already equal to the expected zero-padded `ДД.ММ.ГГГГ`, leave them; otherwise correct by typing the digit string `DDMMYYYY` via `typeIntoField`, then Escape. Radios are clicks.
5. If after correction a date `inputValue` is still wrong, do not click `#next_button`. Return `advanced: false`.
6. Otherwise log `phase=trip-data-next`, click `#next_button` once.
7. `advanced` is true when `#nulla` is no longer visible, or when `td.pr_current[title="Проживание"]` is visible. Do not fill that next page.
8. `finally` closes the browser.

## What this architecture refuses

- A second route, a queue, a table, or an auth change.
- Editing `packages/*`, `apps/api`, `apps/web`, or `apps/workflow-worker`.
- Editing `italy-vms-trip-dates.utils.ts` or calling `fillItalyVmsTripDate` for `#apps_date` / `#appf_date`.
- Reopening the 1900 previous/next datepicker design.
- `page.evaluate`, `fill`, `selectOption`, paste, or `insertText`.
- Filling «Проживание» or any later control.
- Logging the mailbox, the OTP, the passport number, the user email, the phone, or the names.
