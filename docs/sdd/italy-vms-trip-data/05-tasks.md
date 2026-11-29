# Tasks — italy-vms-trip-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Status | **IMPLEMENTED, VERIFICATION BLOCKED**. Architecture and code review OKAY. Live trip-data UI not reached: mail.tm mailbox was not ready. |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVTD-TASK-001](./tasks/IVTD-TASK-001-trip-data.md) | Fill Italy trip data and click Далее | `apps/italy-workflow` `src/modules/start-form` | none | implemented | OKAY | OKAY |

Not parallel. One module owns the whole change.

## Verification

Ran 2026-11-28 against `apps/italy-workflow` on port 8102.

| Check | Result |
|-------|--------|
| `pnpm --filter @vises/italy-vms-start-form run lint` | exit 0 |
| `pnpm --filter @vises/italy-vms-start-form run build` | exit 0 (`nest build`) |
| `GET /api/health` | 200 `{"ok":true}` |
| `POST` without `tripData` (passport present) | 400 `tripData should not be null or undefined` |
| `POST` with §5.1 body (passport + tripData) | 500 `Mailbox address was not ready` — **mail.tm env blocker** (same class as passport pack). Pipe accepted the body; browser never reached trip-data. No `*.spec.ts` added. |

## Hard constraints

- Follow CON-001…CON-006 and DEC-001…DEC-011.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `apps/italy-workflow/.env`.
- Do not edit `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, `docs/sdd/italy-vms-trip-dates/`, or `docs/sdd/italy-vms-passport-data/`.
- Do not log the mailbox address, the OTP, the passport number, the user email, the phone, or the names.
- Do not use `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, paste, or `insertText`.
- Do not change `italy-vms-trip-dates.utils.ts` or call `fillItalyVmsTripDate` for `#apps_date` / `#appf_date`.
- Do not fill «Проживание».
- Echo conventions: file-separation, simple-readable-flow, typescript no enum, local-api-verification, nestjs start-form module only.
