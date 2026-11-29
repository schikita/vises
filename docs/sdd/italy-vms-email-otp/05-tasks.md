# Tasks — italy-vms-email-otp

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Status | **BLOCKED** on the live email step. Plan review OKAY. Architecture OKAY (`3861db60-af6a-4b5a-9d98-b72f7ca5c8d5`). Code review OKAY (`9857d704-8cc3-426e-83f0-9412755075f3`). |
| Date | 2026-11-26 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVEO-TASK-001](./tasks/IVEO-TASK-001-email-otp.md) | Verify Italy step 1 with a mail.tm OTP | `apps/italy-workflow` `src/modules/start-form` | none | blocked on live email step | OKAY | OKAY |

Not parallel. One module owns the whole change.

## Verification

Recorded 2026-11-26 against `pnpm --filter @vises/italy-vms-start-form run start:dev` on port 8102. `.env` was already present and was not committed. No test file was added.

| Command | Result |
|---------|--------|
| `pnpm --filter @vises/italy-vms-start-form run lint` | exit 0 |
| `pnpm --filter @vises/italy-vms-start-form run build` | exit 0 |

| Call | Status | Body |
|------|--------|------|
| `GET /api/health` | 200 | `{"ok":true}` |
| `POST /api/italy-vms/start-form` `{}` | 400 | `{"message":["visaCenter should not be empty","visaCenter must be a string","visaType should not be empty","visaType must be a string","applicantCount must not be less than 1","applicantCount must be an integer number"],"error":"Bad Request","statusCode":400}` |
| `POST` with `visaCenter`, `visaType`, `applicantCount`, and `email` | 400 | `{"message":["property email should not exist"],"error":"Bad Request","statusCode":400}` |
| `POST` with `Москва (Толмачевский)`, `Turismo`, `applicantCount` 1, no `email`, after `#prepay_valid`, `#process_accept`, and `#center_accept` | 200 | `advanced` false, `validationErrors` `[]`, mailbox domain `euploading.com` (`REDACTED@euploading.com`) |

Retried 2026-11-27 after adding the `#center_accept` gate. Lint and build exited 0. The first Turismo POST returned HTTP 500 `Mailbox address was not ready`. The one allowed retry returned HTTP 200, `advanced` false, `validationErrors` `[]`, mailbox domain `euploading.com`. Phase logs: `phase=prepay-next`, `phase=process-accept-next`, `phase=center-accept-next`, then `phase=outcome advanced=false` about 21s later. Those three checkboxes were clicked, each followed by `#next_button`. `#check_email_code` did not appear. The inbox was not opened, and Back was not clicked. After the third click the visible controls were `s_date:text,f_date:text,back_button:button,next_button:button`. The mailbox local-part and any OTP are omitted. Phase logs for this run did not contain an email address or an OTP. The temporary visible-control log was removed from the source.

## Hard constraints

- Follow CON-001…CON-006 and DEC-001…DEC-010.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, or `apps/workflow-worker`.
- Do not log the mailbox address or the OTP.
- Do not use `fill`, `selectOption`, `evaluate`, paste, or a hardcoded mailbox address.
