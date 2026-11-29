# IVCD-TASK-001 — Contract data after arrangement (fill `#info_*` → appointment-date current)

| Field | Value |
|-------|-------|
| id | `IVCD-TASK-001` |
| title | Contract data after arrangement (fill `#info_*` → appointment-date current) |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none (extends shipped arrangement handoff) |
| status | done |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical sibling SDD packs except a one-line cross-link if needed. No new request fields. Do not log passport numbers, addresses, or issued-by text. Do not create `*.spec.ts` / `*.test.ts`. Do not reuse early passport selectors `#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress` for this step. |

## acceptance_criteria

Spec AC-1…AC-10 / FR-1…FR-8. Spec: `docs/sdd/italy-vms-contract-data/02-spec.md`. Plan: `docs/sdd/italy-vms-contract-data/04-plan.md`.

- After arrangement succeeds (`contractDataCurrent` ready): wait contract-data form ready (`contractDataCurrent` and/or `#info_passnum`); do **not** return overall `advanced: true` at arrangement end alone.
- Fill in order from `input.passport`: `#info_passnum` ← `passportNumber`; `#info_passdate` ← `issuedOn` via typed `DDMMYYYY` + Escape; `#info_rupasswhere` ← `issuedBy` (text); `#info_address` ← `homeAddress`. Use `typeIntoField` for text.
- Before Далее: `#info_passdate` `inputValue` must equal zero-padded `ДД.ММ.ГГГГ`. If not → `advanced: false` + message; **do not** click Далее.
- On success: click `#next_button` exactly once; never `#back_button`; never fill read-only `#info_rulname` / `#info_rufname` / `#info_rumname` / `#info_phone`.
- Overall `advanced: true` only when `td.pr_current[title="Выбор даты записи"]` (`appointmentDateCurrent`) after contract-data Далее; else `advanced: false` + `validationErrors`.
- Arrangement end wait on `contractDataCurrent` remains readiness handoff (do not remove/change that wait’s marker).
- No new DTO/request fields. No new Nest module. Straight-line phases in browser utils. Related helpers in one `italy-vms-contract-data.utils.ts`.
- Phase logs without PII dumps. Match existing Patchright surface restrictions of sibling steps.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

Package `lint` may be a no-op; `build` (`nest build`) is the typecheck. Obey `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, `.cursor/rules/nestjs-structure.mdc`, `.cursor/rules/simple-readable-flow.mdc`, `.cursor/rules/local-api-verification.mdc`.

Reuse a healthy `start:dev` on port 8102 if present; otherwise:

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

After listen on port 8102 (PowerShell):

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-full-contract-data.json"
```

- Health → 200.
- Full valid body → record status/body; redact PII. Prefer evidence of contract-data phases / `advanced: true` when live allows. If mail.tm / Chrome / earlier steps block, record environment blocker (do not invent `*.spec.ts`).
- Do not commit ephemeral body JSON with secrets/PII.

## Rules the implementer must follow

- Types/constants/utils stay separate. Contract-data helpers share `italy-vms-contract-data.utils.ts`.
- No `enum`, no `function` keyword, explicit return types, no `any`, no non-null assertions.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Use hand-written surface types.
- Prefer trip-data/residence date typing pattern; do not invent datepicker clicks for `#info_passdate` in this pack.
- Forbidden patterns match passport/means (no `page.evaluate` / `waitForFunction` if those are already banned in this module).
- Do not drive-by refactor unrelated steps.

## Sequence the driver must implement

1. Leave all steps through arrangement person select + arrangement `#next_button` + wait `contractDataCurrent` unchanged as readiness.
2. After arrangement advanced (contract-data current): wait contract-data form ready. If not → return `advanced: false` + form message.
3. Log contract-data fill phase → fill four `#info_*` fields from `input.passport`. If date not sticky → return failure without Далее.
4. `clickNextButton` once → wait `appointmentDateCurrent` → log end → return `toStartFormResult` with overall `advanced` from that wait.

## Done when

- Code matches AC above.
- Lint/build recorded.
- Local API verification recorded (success or env blocker).
- Task status updated to `done` in this file and `05-tasks.md`.
