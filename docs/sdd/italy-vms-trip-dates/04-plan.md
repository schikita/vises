# Plan — italy-vms-trip-dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Status | **APPROVED** (plan review cycle 2 OKAY, `6db49317-6003-4f8d-b4f3-8db8e0ea2054`). Cycle 1 was OKAY (`d5baf9f6-af83-4f86-88ce-016c0759463e`). |
| Date | 2026-11-27 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED** by the product request) |
| Architecture | [`01-target-architecture.md`](./01-target-architecture.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer [6387b269-0fa4-4b2f-b98f-5b16ceb8e9e8](6387b269-0fa4-4b2f-b98f-5b16ceb8e9e8) answered the module, the contract, the fixtures, and the missing popup. Unresolved product unknowns: none. The product request decided both exits, the fixed date, the click-only rule, and the new meaning of `advanced`.

## 1. Goal and acceptance

Extend the existing start-form run so the trip-dates step sets `#s_date` and `#f_date` to `31.12.1900` by datepicker clicks and then clicks `#next_button` once.

Measurable: AC-01…AC-06. The live POST is required evidence. Lint and build do not replace it. If the live year control excludes 1900, AC-05 is the result and the cycle stops as blocked. Do not add a typed fallback to force AC-03.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Start-form driver and date click helper |
| `apps/api` | No |
| `apps/web` | No |
| `apps/workflow-worker` | No |
| `packages/*` | No |
| Root `package.json`, Compose, workspace | No |

No migration. No RabbitMQ. No new env var. No new route. The JSON field list is unchanged. The meaning of `advanced` changes as DEC-008. That change is approved by the 2026-11-27 product request (human checkpoint for this service’s response meaning).

## 3. File map

- `apps/italy-workflow/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-trip-dates.utils.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-browser.utils.ts`

Do not add a barrel `index.ts`. Do not add a Nest module. Do not split one helper per file. Do not change the DTO, the result type, the controller, the service DI, or the Patchright surface type.

Why one task: the new helper and the driver branch are one user-visible behavior on one endpoint. A constants-only task cannot be seen on the HTTP API. The date helper without the driver never runs.

## 4. DAG

```
IVTD-TASK-001 trip dates in the existing start-form
```

No parallel work. The only owner is `apps/italy-workflow` module `src/modules/start-form`.

## 5. Backend notes

- DI unchanged. `StartFormService` still launches one browser and two pages and still maps a thrown `Error` to HTTP 500. A DEC-005 year-range error uses that path. The message must not contain the mailbox or the OTP.
- Driver change in `runItalyVmsStartForm` only, after the first `#next_button`. Add `#s_date` to the watched selectors, after the three consent gates. Keep the email-code field first.
- If the visible gate is `#s_date`, leave the loop and fill dates. Do not click another consent control. Do not open the inbox.
- If the visible gate is `#check_email_code`, keep the current OTP sequence. Replace the final “email field hidden means advanced” return with a wait for `#s_date` and `#f_date` (`ITALY_VMS_TRIP_DATES_TIMEOUT_MS`, 20000). If the email field is still visible, return `advanced: false` and the existing validation errors. Do not fill dates.
- If neither the email field nor `#s_date` appears, keep today’s `advanced: false` return.
- Shared tail once both date fields are visible: call one helper per field, in order `#s_date` then `#f_date`. The helper lives in `italy-vms-trip-dates.utils.ts` and may call the existing `readSelectOptions`. The driver then checks both `inputValue` results.
- Helper straight line for one field: click `#<id> + img.ui-datepicker-trigger`, wait until `#ui-datepicker-div` is visible. If `select.ui-datepicker-year` is visible, click option `1900` or throw DEC-005 with the option list, then click December (`value` `11`, else label `Декабрь` or `December`). If that select is not visible, read `.ui-datepicker-title` and click `a.ui-datepicker-prev` until the title is December 1900. The recorded live title was `November 2026`, with previous and next present. Stop and throw DEC-005 when previous is `ui-state-disabled`, when the title does not change, or at 2400 steps. Include the opening title, the stopped title, and the step count. Then click the day `31` cell for year 1900 and month 11. Do not press keys. Do not `waitForTimeout` between month clicks.
- If either `inputValue` is not exactly `31.12.1900`, do not click `#next_button`. Return HTTP 200 `advanced: false` and include `s_date=<actual>` and `f_date=<actual>` in `validationErrors`, plus the existing page validation text.
- If both values match, log `phase=trip-dates-next`, record page-error counters the same way the OTP click does, click `#next_button` once, then wait `ITALY_VMS_TRIP_ADVANCE_TIMEOUT_MS` (20000). `advanced` is true when both date fields are not visible, or when `#app_list` or `#applist` is visible. Otherwise read validation errors.
- Selectors already added by the first pass stay: `#s_date`, `#f_date`, `#ui-datepicker-div`, `select.ui-datepicker-year`, `select.ui-datepicker-month`, `.ui-datepicker-title`, `a.ui-datepicker-prev`, `a.ui-datepicker-next`, the day cell selector, `#app_list`, `#applist`, the fixed text `31.12.1900`, and the DEC-005 message prefix. Add English and Russian month names, in calendar order, to the selectors constants file. Add `ITALY_VMS_DATEPICKER_MONTH_STEP_LIMIT = 2400` to the timing constants. Trigger selectors stay `#s_date + img.ui-datepicker-trigger` and `#f_date + img.ui-datepicker-trigger`.
- Transaction boundary: none. One request, one browser, `finally` closes it.
- No entity, no queue, no retry of the date submit.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| Turismo skips `#check_email_code` and shows the date fields | DEC-003. Fill dates. Do not return `advanced: false` only for the missing email step |
| Email step does appear | DEC-002. OTP first, then dates |
| Popup has previous/next and no year select. First live title was `November 2026` | DEC-005 revised. Click previous until December 1900. If the widget disables previous or the title sticks earlier, HTTP 500 with that title. Do not type |
| Example cell already says `31.12.1900` | Read `inputValue` of `#s_date` and `#f_date` only |
| `#next_button` exists on earlier steps too | Click it on the date step only after both values match. Success is date fields hidden or `#app_list` / `#applist` visible, not “`#next_button` disappeared” alone |
| `advanced` meaning changes for this service | DEC-008. Field list unchanged. Approved by the product request |
| Logs leak the mailbox or OTP | DEC-009. Phase names, the fixed date, and the year range only |
| Live site down | Record the blocker. Do not add a test file |
| Option click fails because the native popup is closed | Record the year options already read and stop with DEC-005 or with `advanced: false` if the year was present but the click did not stick. Do not copy the visa-select keyboard fallback onto the date |

## 8. Sensitive paths

Do not edit:

- `apps/api/**`
- `apps/web/**`
- `apps/workflow-worker/**`
- `packages/**`
- `package.json` (repo root)
- `pnpm-workspace.yaml`
- `docker-compose*.yml`
- `docs/sdd/italy-vms-start-form/**`
- `apps/italy-workflow/.env`

The response field list is stable. The meaning of `advanced` is a behavior change on this service only, approved in the spec. No migration and no rollback script. Rollback is reverting this module’s driver.

A one-line pointer may be added to `docs/sdd/italy-vms-email-otp/README.md`. Do not rewrite that feature’s spec, plan, or tasks.

## 9. Verification commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

HTTP calls are in the spec §8 and in IVTD-TASK-001. Record status, both field values before the click, whether `#next_button` was clicked, and the body with the mailbox local-part and the OTP omitted.

## 10. Decisions needed from human

None. The product request approved the fixed date, both arrival paths, click-only entry, and the new `advanced` meaning. A live year range that excludes 1900 is an implementation blocker to record, not an open product decision.
