# Tasks — italy-vms-passport-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Status | **IMPLEMENTED, VERIFICATION BLOCKED** |
| Date | 2026-11-27 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVPD-TASK-001](./tasks/IVPD-TASK-001-passport-data.md) | Fill Italy passport data and click Далее | `apps/italy-workflow` `src/modules/start-form` | none | implemented | OKAY | OKAY |

Not parallel. One module owns the whole change.

## Verification

2026-11-27. No product-code change in this pass: the existing driver already matched IVPD-TASK-001. Architecture review OKAY. Code review OKAY. Lint exit 0. `nest build` exit 0.

`GET /api/health` returned HTTP 200 `{"ok":true}`.

`POST /api/italy-vms/start-form` without `passport` returned HTTP 400. Body: `{"message":["passport should not be null or undefined"],"error":"Bad Request","statusCode":400}`.

`POST` with the spec section 5.1 body was called twice. Both returned HTTP 500. Message: `Mailbox address was not ready`. `advanced`, `validationErrors`, `finalUrl`, and `pageTitle` were absent. Mailbox domain was absent. Logs stopped at `phase=browser-launch`, `phase=navigate`, `phase=mail-open`, then `phase=failed status=500`. `phase=trip-date-start` and `phase=passport-start` did not run. The quoted message contains no mailbox local-part, OTP, passport number, user email, phone, or name.

Blocker: mail.tm did not expose an address, so the trip-date step and the passport step were not observed. The 1900 datepicker design was not changed. No typed fallback was added for `#birthdate`, `#passdate`, or `#passtill`. AC-03, AC-04, AC-05, and AC-06 were not exercised on the live page.

## Hard constraints

- Follow CON-001…CON-006 and DEC-001…DEC-017.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `apps/italy-workflow/.env`.
- Do not edit `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, or `docs/sdd/italy-vms-trip-dates/`.
- Do not log the mailbox address, the OTP, the passport number, the user email, the phone, or the names.
- Do not use `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, paste, or `insertText`.
- Do not type `#birthdate`, `#passdate`, or `#passtill`.
- Do not change `fillItalyVmsTripDate` or reopen the 1900 previous/next design.
