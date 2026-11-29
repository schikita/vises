# Tasks — italy-vms-trip-dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Status | **IN PROGRESS**. Plan review cycle 1 OKAY. DEC-005 revised after the live popup had no year select. Pending plan review cycle 2. |
| Date | 2026-11-27 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVTD-TASK-001](./tasks/IVTD-TASK-001-trip-dates.md) | Fill Italy trip dates and click Далее | `apps/italy-workflow` `src/modules/start-form` | none | in progress | pending | pending |

Not parallel. One module owns the whole change.

## Verification

First live attempt, 2026-11-27, before the previous/next revision. Implementer `8edf54f3-0071-41c1-886d-2185233c9658`. Lint exit 0. Build exit 0. `GET /api/health` 200 `{"ok":true}`. `POST /api/italy-vms/start-form` with `Москва (Толмачевский)`, `Turismo`, `applicantCount` 1 returned HTTP 500:

`Trip datepicker cannot select 1900; field=#s_date; controls=select.ui-datepicker-year=not-visible; .ui-datepicker-title=November 2026; a.ui-datepicker-prev=true; a.ui-datepicker-next=true`

Consent gates ran. The email-code field did not appear. `phase=trip-date-start` ran. Both fields were not `31.12.1900`. `#next_button` was not clicked on the date step. No mailbox address and no OTP were in the body or the quoted log. The date was not typed. That attempt followed the first DEC-005, which stopped when the year select was missing. The revised DEC-005 clicks previous until December 1900 or until the widget stops. A second live POST is required after that change.

## Hard constraints

- Follow CON-001…CON-006 and DEC-001…DEC-010.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, or Docker Compose.
- Do not log the mailbox address or the OTP.
- Do not use `fill`, `selectOption`, `evaluate`, paste, or keyboard entry of the date.
- If the datepicker cannot select year 1900, stop and record the year range. Do not type `31.12.1900`.
