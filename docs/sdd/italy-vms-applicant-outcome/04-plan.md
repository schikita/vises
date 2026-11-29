# Plan — italy-vms-applicant-outcome

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` |
| Status | **READY FOR IMPLEMENTATION**. Product request (2026-11-28) approved MVP decisions and ordered full SDD through implementation. |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED**) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer named the module, residence end-state on `expensesCurrent`, missing mezziwhom selectors, HTML SoT, and sibling patterns. Unresolved product unknowns: none for MVP. Live extra fields after mezziwhom2/3 are an open risk, not a blocker.

## 1. Goal and acceptance

Extend the existing start-form run so that after residence advances onto «Расходы», the driver waits for the paid-by radios, selects `applicantOutcome.paidBy`, clicks `#next_button` once, and treats success as progress current «Данные для договора».

Measurable: AC-1…AC-7 in the spec. Live `POST` is required evidence when the environment allows. Lint and build do not replace it. If mail.tm or Chrome blocks earlier steps, record that environment blocker. Do not invent sponsor detail fields.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Request DTO, types, selectors, timing, utils, service mapping, browser orchestration |
| `apps/api` | No |
| `apps/web` | No |
| `packages/*` | No |

No migration. No RabbitMQ. No new env var. No new route. Request gains required `applicantOutcome`. Meaning of `advanced: true` extends past expenses (approved).

## 3. File map

- `apps/italy-workflow/src/modules/start-form/dto/start-form-applicant-outcome.dto.ts` (new)
- `apps/italy-workflow/src/modules/start-form/dto/start-form-request.dto.ts`
- `apps/italy-workflow/src/modules/start-form/types/start-form-applicant-outcome.types.ts` (new)
- `apps/italy-workflow/src/modules/start-form/types/start-form-result.types.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-applicant-outcome.utils.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-browser.utils.ts`
- `apps/italy-workflow/src/modules/start-form/start-form.service.ts`

Do not add a barrel `index.ts`. Do not add a Nest module. Do not split one helper per file. Do not change the controller, `StartFormModule`, or Patchright surface types unless a new locator method is strictly required (prefer existing `click` / visibility helpers).

Why one task: DTO without driver never runs; driver without DTO cannot accept `paidBy`. One user-visible behavior on one endpoint.

## 4. DAG

```
IVAO-TASK-001 applicant outcome on the existing start-form
```

No parallel work. Owner: `apps/italy-workflow` module `src/modules/start-form`.

## 5. Backend notes

- DI unchanged. `StartFormService.startForm` adds `applicantOutcome: { paidBy }` to the object passed to `runItalyVmsStartForm`. Copy fields; do not log PII (paidBy is non-PII categorical — logging `paidBy` in phase logs is allowed).
- `StartFormApplicantOutcomeDto`: `@IsIn(['applicant', 'invitingParty', 'otherSponsor'])` on `paidBy`.
- `ItalyVmsStartFormInput` gains `applicantOutcome: ItalyVmsApplicantOutcomeInput`.
- Types: `ItalyVmsApplicantOutcomePaidBy = 'applicant' | 'invitingParty' | 'otherSponsor'`; `ItalyVmsApplicantOutcomeInput = { paidBy: ... }`. No `enum`.
- Selectors to add:
  - `expensesPaidByApplicant`: `#mezziwhom1`
  - `expensesPaidByInvitingParty`: `#mezziwhom2`
  - `expensesPaidByOtherSponsor`: `#mezziwhom3`
  - `expensesPaidByGroup`: `#mezziwhom` (optional readiness)
  - `contractDataCurrent`: `td.pr_current[title="Данные для договора"]`
  - Messages: form not appear / step did not advance (same wording style as residence).
- `expensesCurrent` already exists — reuse for readiness.
- Timeouts: `ITALY_VMS_APPLICANT_OUTCOME_FORM_TIMEOUT_MS`, `ITALY_VMS_APPLICANT_OUTCOME_ADVANCE_TIMEOUT_MS`, each `20_000`. Poll stays `ITALY_VMS_POLL_INTERVAL_MS`.
- Utils in `italy-vms-applicant-outcome.utils.ts`:
  - `waitForItalyVmsApplicantOutcomeForm`
  - `selectItalyVmsApplicantOutcomePaidBy`
  - `waitForItalyVmsApplicantOutcomeAdvanced`
  Straight-line; click via `page.locator(selector).click({ timeout: ITALY_VMS_ACTION_TIMEOUT_MS })` like residence host type. Reuse `clickNextButton` from page utils in the browser orchestrator (not inside select helper).
- Driver change in `runItalyVmsStartForm`: after successful `waitForItalyVmsResidenceAdvanced`, do **not** return yet. Instead:
  1. log `phase=applicant-outcome-start`
  2. wait for form ready
  3. if not ready → `advanced: false` + form message
  4. log `phase=applicant-outcome-select paidBy=...`
  5. select radio
  6. log `phase=applicant-outcome-next`
  7. `clickNextButton`
  8. wait advanced (contract data current)
  9. log `phase=applicant-outcome-end`
  10. return with `advanced` from that wait
- If residence did not advance, keep existing early return (do not attempt applicant outcome).
- Transaction boundary: none. One request, one browser, `finally` closes it.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| mail.tm / Chrome blocks before expenses | Record environment blocker; same as trip-data/passport packs. No test file |
| Extra fields after invitingParty / otherSponsor | MVP radio-only; advance failure reported; follow-up if captured |
| `advanced` meaning change | Spec NFR-4; no in-repo caller assumed; approved by product request |
| Breaking request body | Documented; 400 without `applicantOutcome` is acceptance |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

`GET http://127.0.0.1:8102/api/health`

`POST http://127.0.0.1:8102/api/italy-vms/start-form` without `applicantOutcome` → 400.

`POST` with full body including `applicantOutcome.paidBy: "applicant"` → record status/body (redact PII). Prefer verifying the 400 path even if live browser is blocked.

## 9. Human checkpoint

Public request contract and meaning of `advanced` change. The 2026-11-28 product request is the approval. No migration.
