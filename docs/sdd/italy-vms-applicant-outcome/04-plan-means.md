# Plan — italy-vms-applicant-outcome means / other-sponsor

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` (means extension) |
| Status | **DONE**. Architecture OKAY, code OKAY. Live means branch env-blocked (mail.tm). |
| Date | 2026-11-28 |
| Spec | [`02-spec-means.md`](./02-spec-means.md) (**APPROVED**) |
| Discovery | [`00-discovery-means.md`](./00-discovery-means.md) |
| Prior MVP plan | [`04-plan.md`](./04-plan.md) (historical) |
| Tasks | [`05-tasks-means.md`](./05-tasks-means.md) |

Context gate: sufficient. Explorer + discovery named modules, HTML SoT, ValidateIf pattern, wrong advance wait, and locked routing assumptions. Unresolved product unknowns: none that block FRs. Live invitingParty / post–otherSponsor routing drift is an open risk, not a blocker.

## 1. Goal and acceptance

Extend the shipped paidBy step so that after paidBy + Далее the driver completes applicant means, sponsor means, and/or other-sponsor name (per `paidBy`), then treats success as progress current «Данные для договора» only after those follow-ons.

Measurable: AC-1…AC-8 in `02-spec-means.md`. Live `POST` when environment allows. DTO 400 paths are required even if browser is blocked earlier. No `*.spec.ts`.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | DTO, types, selectors, timing/messages, utils, service mapping, browser orchestration |
| `apps/api` / `apps/web` / `packages/*` | No |

No migration. No RabbitMQ. No new env var. No new route. Breaking: conditional fields under `applicantOutcome`.

## 3. File map

Extend (prefer; do not add a new Nest module):

- `dto/start-form-applicant-outcome.dto.ts` — ValidateIf `means` / `sponsorMeans` / `otherSponsorName`
- `types/start-form-applicant-outcome.types.ts` — unions + input shape
- `constants/start-form-selectors.constants.ts` — means / sponsor means / other-sponsor selectors + failure messages
- `constants/start-form-timing.constants.ts` — optional branch form timeouts (reuse 20s class if already present)
- `utils/italy-vms-applicant-outcome.utils.ts` — wait/select/fill helpers for branches; final advance wait stays contract-data
- `utils/italy-vms-browser.utils.ts` — straight-line phases after paidBy next
- `start-form.service.ts` — map new fields into browser input

Do not add a barrel `index.ts`. Do not invent a shared means enum that maps sponsor UI onto `#mezzi*`. Do not change passport/trip/residence semantics.

## 4. DAG

```
IVAO-MEANS-001 means / other-sponsor follow-on on existing start-form
```

No parallel work. Owner: `apps/italy-workflow` `src/modules/start-form`.

Why one task: DTO without driver cannot exercise branches; driver without DTO cannot accept branch fields. One endpoint, one behavior.

## 5. Backend notes

### DTO / types

- Keep `paidBy` `@IsIn([...])`.
- `@ValidateIf(paidBy === 'applicant')` + `@IsDefined()` + `@IsIn([...])` on `means`.
- `@ValidateIf(paidBy === 'invitingParty' || paidBy === 'otherSponsor')` + `@IsDefined()` + `@IsIn([...])` on `sponsorMeans`.
- `@ValidateIf(paidBy === 'otherSponsor')` + `@IsDefined()` + `@IsString()` + `@IsNotEmpty()` on `otherSponsorName` (charset regex optional).
- Types: `ItalyVmsApplicantMeans`, `ItalyVmsSponsorMeans`, extend `ItalyVmsApplicantOutcomeInput`. No `enum`.

### Selectors (add)

- Applicant means group `#mezzi`; `#mezzi1`…`#mezzi6`
- Sponsor means group `#sponsor_mezzi`; `#sponsor_mezzi1`…`#sponsor_mezzi5`
- Other sponsor `#mezziwhomother`
- Messages for: means form not ready, other-sponsor form not ready, sponsor means not ready, step did not advance (reuse/refine existing applicant-outcome messages)

### Utils (straight-line helpers in one `italy-vms-applicant-outcome.utils.ts`)

Keep existing paidBy wait/select. Add:

- `waitForItalyVmsApplicantMeansForm` / `selectItalyVmsApplicantMeans`
- `waitForItalyVmsOtherSponsorForm` / `fillItalyVmsOtherSponsorName`
- `waitForItalyVmsSponsorMeansForm` / `selectItalyVmsSponsorMeans`
- Keep `waitForItalyVmsApplicantOutcomeAdvanced` = contract-data current (final only)

Map domain values → selectors inside utils (not in public API).

### Browser orchestration (after paidBy select + next)

1. Branch on `paidBy` (plain `if`, no registry).
2. `applicant`: wait means → select → next → wait contract-data.
3. `invitingParty`: wait sponsor means → select → next → wait contract-data.
4. `otherSponsor`: wait other-sponsor → fill → next → wait sponsor means → select → next → wait contract-data.
5. Phase logs: `applicant-outcome-means-*`, `applicant-outcome-other-sponsor-*`, `applicant-outcome-sponsor-means-*` (match existing `phase=` style). Do not log full `otherSponsorName`.

### Service

Pass `means`, `sponsorMeans`, `otherSponsorName` through with `paidBy`.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| invitingParty / post–otherSponsor live DOM ≠ capture | Fail closed `advanced: false`; documented assumption |
| mail.tm / applicants-list blocker | Record env blocker; still verify DTO 400 |
| Breaking body for paidBy-only clients | Spec NFR-4; approved |
| PII in otherSponsorName | Avoid dumping value in phase logs |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Reuse existing listener on `8102` if healthy; do not start conflicting duplicates.

| Call | Expect |
|------|--------|
| `GET /api/health` | 200 |
| `POST` `paidBy: applicant` without `means` | 400 |
| `POST` `paidBy: invitingParty` without `sponsorMeans` | 400 |
| `POST` `paidBy: otherSponsor` without `otherSponsorName` or `sponsorMeans` | 400 |
| `POST` full valid body (any branch) | record status/body; if earlier env blocker, document it |

## 9. Human checkpoint

Public request contract grows conditional fields. Product request 2026-11-28 + APPROVED spec are approval. No migration. Routing assumption for post–otherSponsor → sponsor means is documented.
