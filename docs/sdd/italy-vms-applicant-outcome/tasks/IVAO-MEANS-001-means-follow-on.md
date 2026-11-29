# IVAO-MEANS-001 — Means / other-sponsor follow-on after paidBy

| Field | Value |
|-------|-------|
| id | `IVAO-MEANS-001` |
| title | Means / other-sponsor follow-on after paidBy |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none (extends shipped IVAO-TASK-001) |
| status | done |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical sibling SDD packs. Public API: breaking conditional fields on `applicantOutcome`. Do not log full `otherSponsorName`. |

## acceptance_criteria

Spec AC-1…AC-8 / FR-1…FR-10. Spec: `docs/sdd/italy-vms-applicant-outcome/02-spec-means.md`. Plan: `docs/sdd/italy-vms-applicant-outcome/04-plan-means.md`.

- Keep required `paidBy` radio mapping (`#mezziwhom1|2|3`) and paidBy form wait as shipped.
- Extend `StartFormApplicantOutcomeDto` / `ItalyVmsApplicantOutcomeInput` with ValidateIf:
  - `means` required when `paidBy === 'applicant'`
  - `sponsorMeans` required when `paidBy === 'invitingParty' || paidBy === 'otherSponsor'`
  - `otherSponsorName` required (`@IsString` `@IsNotEmpty`) when `paidBy === 'otherSponsor'`
- Domain unions (no `enum`):
  - `means`: `cash` | `travelersChecks` | `creditCard` | `prepaidLodging` | `prepaidTransport` | `other` → `#mezzi1`…`#mezzi6`
  - `sponsorMeans`: `cash` | `allExpenses` | `transport` | `lodging` | `other` → `#sponsor_mezzi1`…`#sponsor_mezzi5`
- After paidBy + Далее: **do not** wait for contract-data yet. Wait for branch UI via field selectors while «Расходы» may stay current.
- Branch A (`applicant`): wait `#mezzi*` / `#mezzi` → click one means → `#next_button` → wait contract-data.
- Branch B (`invitingParty`): wait `#sponsor_mezzi*` (not `#mezzi*`) → click one sponsorMeans → `#next_button` → wait contract-data.
- Branch C (`otherSponsor`): wait `#mezziwhomother` → fill `otherSponsorName` → `#next_button` → wait `#sponsor_mezzi*` → click one sponsorMeans → `#next_button` → wait contract-data.
- `advanced: true` only when `td.pr_current[title="Данные для договора"]` is visible after the branch completes.
- Extend existing applicant-outcome files; service maps new fields. Phase logs for each branch stage; do not dump `otherSponsorName`.
- No new Nest module. No `*.spec.ts` / `*.test.ts`. No multi-select. Do not unify means enums onto wrong selectors.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

Package `lint` is currently a no-op exit 0; `build` (`nest build`) is the typecheck. Still obey `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, `.cursor/rules/nestjs-structure.mdc`, `.cursor/rules/simple-readable-flow.mdc`, `.cursor/rules/local-api-verification.mdc`.

Reuse an existing healthy `start:dev` on port 8102 if present; otherwise:

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

After listen on port 8102 (PowerShell):

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-missing-means.json"
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-missing-sponsor-means.json"
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-other-sponsor-incomplete.json"
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-full-applicant-means.json"
```

- `paidBy: applicant` without `means` → HTTP 400 (required).
- `paidBy: invitingParty` without `sponsorMeans` → HTTP 400 (required).
- `paidBy: otherSponsor` missing `otherSponsorName` and/or `sponsorMeans` → HTTP 400 (required).
- Full valid body → record status/body; redact PII. If applicants-list / mail.tm / Chrome blocks earlier, record environment blocker.
- Do not commit ephemeral body JSON files if they contain fixtures only for the call.

## Rules the implementer must follow

- Types, DTO, constants, utils stay in separate files. Related wait/select/fill/advanced helpers share `italy-vms-applicant-outcome.utils.ts`.
- No `enum`, no `function` keyword, explicit return types, no `any`, no non-null assertions.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Use hand-written surface types.
- Allowed: `locator.click`, `locator.fill` **only** for `#mezziwhomother`, visibility/`count` polls like residence, `clickNextButton` in browser utils.
- Forbidden: `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, inventing multi-select arrays, creating test files, using `#mezzi*` for invitingParty/otherSponsor means.

## Sequence the driver must implement

1. Leave all steps through residence unchanged. If residence did not advance, keep existing early return.
2. Log `phase=applicant-outcome-start`. Wait for paidBy form. Select `paidBy`. Log next. `clickNextButton` once.
3. If `paidBy === 'applicant'`:
   - Wait applicant means ready → select `means` → next → wait contract-data.
4. Else if `paidBy === 'invitingParty'`:
   - Wait sponsor means ready → select `sponsorMeans` → next → wait contract-data.
5. Else (`otherSponsor`):
   - Wait other-sponsor ready → fill name → next → wait sponsor means → select `sponsorMeans` → next → wait contract-data.
6. On any readiness failure, return `advanced: false` with a clear message. Final advance failure uses Applicant Outcome / means step message.
7. Log `phase=applicant-outcome-end`. Return `advanced` from final contract-data wait.

## Out of scope

- Contract data / booking steps after expenses
- Multi-applicant expenses loop
- Frontend, migrations, events, shared packages
- Test/spec files
- Unifying applicant and sponsor means into one enum

## Verification notes

| Check | Result |
|-------|--------|
| `pnpm --filter @vises/italy-vms-start-form run lint` | exit 0 (no-op) |
| `pnpm --filter @vises/italy-vms-start-form run build` | exit 0 (`nest build`) |
| `GET /api/health` on 8102 | 200 `{"ok":true}` (reused existing `start:dev`) |
| `POST` `paidBy: applicant` without `means` | **400** `applicantOutcome.means should not be null or undefined` (+ `IsIn` message) |
| `POST` `paidBy: invitingParty` without `sponsorMeans` | **400** `applicantOutcome.sponsorMeans should not be null or undefined` (+ `IsIn` message) |
| `POST` `paidBy: otherSponsor` without `otherSponsorName` / `sponsorMeans` | **400** both fields required (`IsDefined` / `IsNotEmpty` / `IsIn`) |
| `POST` full valid body (`paidBy: applicant`, `means: cash`) | Validation accepted; live run blocked earlier: **500** `Mailbox address was not ready` (mail.tm env). Prior MVP also blocked before Applicant Outcome. |

DTO shape shipped: `applicantOutcome: { paidBy, means?, sponsorMeans?, otherSponsorName? }` with ValidateIf per branch. Ephemeral body JSON used only for curl; not committed.
