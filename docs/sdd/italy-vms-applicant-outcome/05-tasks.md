# Tasks — italy-vms-applicant-outcome

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` |
| Status | **IMPLEMENTED, LIVE ADVANCE ENV-BLOCKED**. Architecture and code review OKAY. Full expenses step not reached: applicants-list readiness failed earlier. |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVAO-TASK-001](./tasks/IVAO-TASK-001-applicant-outcome.md) | Fill Applicant Outcome and click Далее | `apps/italy-workflow` `src/modules/start-form` | none | implemented | OKAY | OKAY |

Not parallel. One module owns the whole change.

## Verification

Ran 2026-11-28 against `apps/italy-workflow` on port 8102.

| Check | Result |
|-------|--------|
| `pnpm --filter @vises/italy-vms-start-form run lint` | exit 0 |
| `pnpm --filter @vises/italy-vms-start-form run build` | exit 0 (`nest build`) |
| `GET /api/health` | 200 `{"ok":true}` |
| `POST` without `applicantOutcome` | 400 `applicantOutcome should not be null or undefined` |
| `POST` illegal `paidBy` | 400 must be one of `applicant, invitingParty, otherSponsor` |
| `POST` full body `paidBy=applicant` | 200 `advanced:false`; `validationErrors` includes `Applicants list button was not ready` — **env blocker before Applicant Outcome** |

## Hard constraints

- Follow spec FR/NFR/AC and plan file map.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `apps/italy-workflow/.env`.
- Do not edit historical docs under other `docs/sdd/italy-vms-*` packs except this feature folder.
- Do not log mailbox local-part, OTP, passport number, email, phone, or names.
- No `enum`, no `function` keyword, explicit return types, no `any` / `as any` / `as unknown as` / `!`.
- File separation: types / dto / constants / utils in separate files; related helpers share one utils file.
- Straight-line flow; no registries or factories.
- Echo conventions: file-separation, simple-readable-flow, typescript-conventions, nestjs-structure, local-api-verification.
