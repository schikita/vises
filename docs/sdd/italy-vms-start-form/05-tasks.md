# Tasks — italy-vms-start-form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Status | **DONE** |
| Date | 2026-11-26 |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVMS-TASK-001](./tasks/IVMS-TASK-001-scaffold.md) | Scaffold Nest app, config, health | `apps/italy-vms-start-form` | none | done | OKAY | OKAY |
| [IVMS-TASK-002](./tasks/IVMS-TASK-002-start-form.md) | First-step Patchright driver and POST | `apps/italy-vms-start-form` | IVMS-TASK-001 | done | OKAY | OKAY |

Not parallel: both tasks own `apps/italy-vms-start-form`.

## Verification (2026-11-26)

Lint and build for `@vises/italy-vms-start-form` exited 0. Service: `pnpm --filter @vises/italy-vms-start-form run start:dev` on port 8102.

| Call | Status | Body |
|------|--------|------|
| `GET /api/health` | 200 | `{"ok":true}` |
| `POST /api/italy-vms/start-form` `{}` | 400 | validation message array |
| `POST` center `Москва (Толмачевский)`, `visaType` `__discover__`, count 1, email `dobroslovp@mail.ru` | 422 | live `#vtype` options including `13` `Turismo` |
| `POST` same center, `visaType` `Turismo`, count 1, same email | 200 | `advanced: true`, `finalUrl` on `/autoform/?t=...&lang=ru`, `selectedVisaType` `13` / `Turismo`, `validationErrors` `[]` |

Architecture review `71f27d92-2acf-43c2-88f8-1beb2b18c82e`: OKAY. Code review `ffb7c467-6c9c-4035-aef1-d806e9608040`: OKAY.

## Hard constraints

- Follow CON-001…CON-006 and DEC-006…DEC-012.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`.
- Do not import Patchright at module top level.
- Do not use `fill`, `selectOption`, or `evaluate` to set fields.
