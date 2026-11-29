# IVAO-TASK-001 — Fill Applicant Outcome and click Далее

| Field | Value |
|-------|-------|
| id | `IVAO-TASK-001` |
| title | Fill Applicant Outcome and click Далее |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none |
| status | done |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical sibling SDD packs. Public API request body gains required `applicantOutcome` (breaking). |

## acceptance_criteria

Spec AC-1…AC-7 / FR-1…FR-8. Spec: `docs/sdd/italy-vms-applicant-outcome/02-spec.md`. Plan: `docs/sdd/italy-vms-applicant-outcome/04-plan.md`.

- Add required nested `applicantOutcome` on `StartFormRequestDto` with `paidBy: 'applicant' | 'invitingParty' | 'otherSponsor'`. Missing/invalid → HTTP 400. Do not add a route.
- Keep all prior steps unchanged through residence. Continue only after `waitForItalyVmsResidenceAdvanced` succeeds.
- After residence advance: wait for Applicant Outcome ready (`expensesCurrent` and/or `#mezziwhom1|2|3` visible), select radio from `paidBy`, click `#next_button` once via `clickNextButton`, wait until `td.pr_current[title="Данные для договора"]` is visible.
- Map: `applicant` → `#mezziwhom1`, `invitingParty` → `#mezziwhom2`, `otherSponsor` → `#mezziwhom3`. Always click the chosen radio even if default-checked.
- `advanced: true` only when contract-data progress current is visible. Do not fill contract-data fields.
- New files: `dto/start-form-applicant-outcome.dto.ts`, `types/start-form-applicant-outcome.types.ts`, `utils/italy-vms-applicant-outcome.utils.ts`. Selectors/messages and timeouts in existing constants files. Service maps `applicantOutcome.paidBy`.
- Phase logs: `applicant-outcome-start`, `applicant-outcome-select`, `applicant-outcome-next`, `applicant-outcome-end` (may include `paidBy=`).
- No sponsor detail fields. No `*.spec.ts` / `*.test.ts`.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

Package `lint` is currently a no-op exit 0; `build` (`nest build`) is the typecheck. Still obey `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, `.cursor/rules/nestjs-structure.mdc`, `.cursor/rules/simple-readable-flow.mdc`, `.cursor/rules/local-api-verification.mdc`.

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

After listen on port 8102 (PowerShell):

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-missing-applicant-outcome.json"
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body.json"
```

- Missing-`applicantOutcome` body (valid passport/tripData/residence present) → expect HTTP 400.
- Full body with `applicantOutcome: { "paidBy": "applicant" }` → record status and body; redact PII. If mail.tm/Chrome blocks earlier, record environment blocker.
- Do not commit ephemeral body JSON files if they contain fixtures only for the call.

## Rules the implementer must follow

- Types, DTO, constants, utils stay in separate files. Related wait/select/advanced helpers share `italy-vms-applicant-outcome.utils.ts`.
- No `enum`, no `function` keyword, explicit return types, no `any`, no non-null assertions.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Use hand-written surface types.
- Allowed: `locator.click`, visibility/`count` polls like residence, `clickNextButton` in browser utils.
- Forbidden: `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, inventing sponsor fields, creating test files.

## Sequence the driver must implement

1. Leave all steps through residence fill + residence next + `waitForItalyVmsResidenceAdvanced` as they are.
2. If residence did not advance, return existing residence failure result (do not start applicant outcome).
3. Log `phase=applicant-outcome-start`. Wait up to 20 s until expenses current or a mezziwhom radio is visible.
4. If not ready → `advanced: false` with Applicant Outcome form message.
5. Log `phase=applicant-outcome-select paidBy=...`. Click the mapped radio.
6. Log `phase=applicant-outcome-next`. `clickNextButton` once.
7. Wait up to 20 s for `td.pr_current[title="Данные для договора"]`.
8. Log `phase=applicant-outcome-end`. Return `advanced` from that wait; on failure include step message in `validationErrors`.

## Out of scope

- Contract data / booking steps after expenses
- Sponsor detail fields for inviting party / other sponsor
- Frontend, migrations, events, shared packages
- Test/spec files

## Verification notes (2026-11-28)

| command / call | result |
|----------------|--------|
| lint | exit 0 |
| nest build | exit 0 |
| `GET /api/health` | 200 `{"ok":true}` |
| `POST` without `applicantOutcome` | 400 `applicantOutcome should not be null or undefined` |
| `POST` illegal `paidBy` | 400 `applicantOutcome.paidBy must be one of the following values: applicant, invitingParty, otherSponsor` |
| `POST` full body `paidBy=applicant` | 200 `advanced:false`; `validationErrors`: `Applicants list button was not ready` — live-site env blocker before Applicant Outcome; request accepted by ValidationPipe |

No `*.spec.ts` / `*.test.ts` created.
API field: required `applicantOutcome.paidBy` ∈ `applicant` \| `invitingParty` \| `otherSponsor`.
