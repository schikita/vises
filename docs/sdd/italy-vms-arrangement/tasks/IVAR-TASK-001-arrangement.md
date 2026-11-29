# IVAR-TASK-001 — Arrangement after means (list → visa_text → contract-data)

| Field | Value |
|-------|-------|
| id | `IVAR-TASK-001` |
| title | Arrangement after means (list → visa_text → contract-data) |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none (extends shipped means handoff) |
| status | done |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical sibling SDD packs except a one-line cross-link if needed. No new request fields. Do not log full Russian names or full `#visa_text` option dumps. Do not create `*.spec.ts` / `*.test.ts`. |

## acceptance_criteria

Spec AC-1…AC-8 / FR-1…FR-9. Spec: `docs/sdd/italy-vms-arrangement/02-spec.md`. Plan: `docs/sdd/italy-vms-arrangement/04-plan.md`.

- After means branch + Далее: **do not** wait for `contractDataCurrent`. Wait for post-means applicants list tofinish readiness (`Оформить запись` + `tofinish` on `#mobile_order_top > input`).
- Dedicated tofinish ready-check — **do not** reuse passport `applicantsListButtonReady` / `openItalyVmsNextApplicant` (`addapp`).
- Click tofinish **once** → wait `#visa_text` ready.
- Select exactly one option matching `passport.surnameRu` + `passport.givenNameRu`, prefer full label `{surnameRu} {givenNameRu}, {YYYY-MM-DD}` from zero-padded `passport.birthDate`; exclude values `0` and `-1`; fail clearly on 0 or >1 matches.
- Click `#next_button` (existing `clickNextButton`).
- `advanced: true` only when `td.pr_current[title="Данные для договора"]` after arrangement Далее; else `advanced: false` + `validationErrors`.
- No new DTO/request fields. No new Nest module. Straight-line phases in browser utils. Related arrangement helpers in one `italy-vms-arrangement.utils.ts`.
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
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-full-arrangement.json"
```

- Health → 200.
- Full valid body → record status/body; redact PII. Prefer evidence of arrangement phases / `advanced: true` when live allows. If mail.tm / Chrome / earlier steps block, record environment blocker (do not invent `*.spec.ts`).
- Do not commit ephemeral body JSON with secrets/PII.

## Rules the implementer must follow

- Types/constants/utils stay separate. Arrangement helpers share `italy-vms-arrangement.utils.ts`.
- No `enum`, no `function` keyword, explicit return types, no `any`, no non-null assertions.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Use hand-written surface types.
- Prefer existing `readSelectOptions` + activate pattern used by siblings; forbidden patterns match passport/means (no `page.evaluate` / `waitForFunction` if those are already banned in this module).
- Do not drive-by refactor unrelated steps.

## Sequence the driver must implement

1. Leave all steps through means branch selection + their `#next_button` clicks unchanged except the **final** means advance wait.
2. After means branch next: wait post-means list tofinish ready. If not ready → return `advanced: false` + list message.
3. Log arrangement list phase → click tofinish once.
4. Wait `#visa_text` ready. If not → return failure.
5. Match/select arrangement person from `input.passport`. If 0 or >1 → return failure.
6. `clickNextButton` once → wait `contractDataCurrent` → log end → return `toStartFormResult` with `advanced` from that wait.

## Done when

- Code matches AC above.
- Lint/build recorded.
- Local API verification recorded (success or env blocker).
- Task status updated to `done` in this file and `05-tasks.md`.
