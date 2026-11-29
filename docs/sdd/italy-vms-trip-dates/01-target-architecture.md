# Target architecture — italy-vms-trip-dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Status | **APPROVED** with the spec |
| Spec | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |

## Process boundary

Same Nest process as the start-form and email-OTP work. No new app, no new module, no shared package, no new HTTP route.

| Boundary | Decision |
|----------|----------|
| Package | `@vises/italy-vms-start-form` |
| Path | `apps/italy-workflow` |
| Endpoint | Existing `POST /api/italy-vms/start-form` |
| State | One HTTP request owns one browser and one context, then closes them |
| Pages | Unchanged: Italy form and `https://mail.tm/` in that context |
| Dates | Fixed visible value `31.12.1900` on both fields. Not taken from the body, env, or mail |
| Data stores | None. No TypeORM, no RabbitMQ |
| Upstream | `ITALY_VMS_FORM_URL` and the live Italy form |
| Callers | Any HTTP client. `apps/api` is not wired |

## Module layout

Stay inside `apps/italy-workflow/src/modules/start-form/`.

```
constants/start-form-selectors.constants.ts   date, popup, and next-step selectors; year-range message
constants/start-form-timing.constants.ts      date-step appear and advance timeouts
utils/italy-vms-trip-dates.utils.ts           new; one file for the click sequence
utils/italy-vms-browser.utils.ts              continue into the date step from both exits
utils/italy-vms-page.utils.ts                 unchanged unless a wait helper is missing a caller it already has
utils/italy-vms-input.utils.ts                reuse readSelectOptions; do not type the date here
start-form.service.ts                         unchanged DI; year-range Error still maps to HTTP 500
dto/start-form-request.dto.ts                 unchanged
types/start-form-result.types.ts              unchanged fields; advanced meaning is the date step
types/patchright-surface.types.ts             unchanged; still no fill, selectOption, evaluate
```

`StartFormModule` and DI stay as they are. Date helpers are not methods on the service.

Config, health, `main.ts`, and `app.module.ts` stay unchanged.

## Runtime sequence

1. The existing driver opens the Italy form, reads the mail.tm address, and fills step 1. That part does not change.
2. The consent watch also treats a visible `#s_date` as the date step. Order stays `#check_email_code`, then the three consent checkboxes, then `#s_date`. A visible email-code field still wins.
3. Consent checkboxes are still clicked, then `#next_button`, at most three times.
4. If `#check_email_code` is visible, the existing OTP path runs (inbox, code, Back, type, `#next_button`). The run then waits until `#s_date` and `#f_date` are visible. If the email field stays visible, the run returns `advanced: false` and does not fill dates.
5. If the date fields are already showing and the email-code field never appeared, the run fills the dates. That is not a failure.
6. For each date field, click its sibling `img.ui-datepicker-trigger`. If a year select lists 1900, click that option, then December, then day 31. If the popup has no year select, click `a.ui-datepicker-prev` until `.ui-datepicker-title` reads December 1900, then click day 31. The 2026-11-27 live popup opened on `November 2026` with previous and next links and no year select.
7. If those clicks stop before December 1900 (disabled previous, unchanged title, or the 2400-step cap) or the year select omits 1900, throw. The service returns HTTP 500 with that message. Do not type the date. Do not click `#next_button`.
8. When both fields show `31.12.1900`, click `#next_button` once.
9. `advanced` is true when both date fields are no longer visible, or when `#app_list` or `#applist` is visible. Otherwise `advanced` is false and `validationErrors` carries the page text plus the field values that did not match.
10. `finally` closes the browser. Do not click `#back_button`. Do not fill the applicants list or a passport page.

## What this architecture refuses

- A new route, a request date field, or a second browser.
- `locator.fill`, `selectOption`, `page.evaluate`, paste, or `pressSequentially` of `31.12.1900`.
- A typed fallback when the widget’s year range excludes 1900.
- Logging the mailbox address or the OTP.
- Editing `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, or the closed start-form documents.
