# Spec — Italy VMS start-form Applicant Outcome means / other-sponsor follow-on

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` (means extension) |
| Prior MVP | [`02-spec.md`](./02-spec.md) (paidBy radios only — historical) |
| Discovery | [`00-discovery-means.md`](./00-discovery-means.md) |
| Date | 2026-11-28 |
| Status | Decisions 1–10 **APPROVED** |

## 1. Summary

Extend the shipped Applicant Outcome (`paidBy` → `#mezziwhom1|2|3`) so that after Далее the automation completes the branch that still sits under progress «Расходы»: applicant means, sponsor means, and/or other-sponsor name, then advances to «Данные для договора». The caller supplies conditional `means`, `sponsorMeans`, and `otherSponsorName` beside required `paidBy`; success (`advanced: true`) is only when contract-data progress is current **after** those follow-on steps.

## 2. Actors and roles

| Actor | Role |
| --- | --- |
| API client | Calls `POST /api/italy-vms/start-form` with `applicantOutcome` including branch fields |
| Italy VMS start-form service | Runs browser automation against the live Italy VMS autoform |
| Italy VMS autoform (external) | Hosts «Расходы» branch pages (paid-by, means, other-sponsor) and «Данные для договора» |

No end-user web UI actor. No new auth roles.

## 3. Functional requirements

**FR-1 (APPROVED — shipped MVP retained).** After residence advances onto the expenses step, the automation SHALL wait until the paid-by page is ready: progress `td.pr_current[title="Расходы"]` and/or paid-by radios `#mezziwhom1|2|3` interactable. It SHALL select exactly one radio from required `paidBy`:

| `paidBy` | DOM id | Form value |
| --- | --- | --- |
| `applicant` | `#mezziwhom1` | `0` |
| `invitingParty` | `#mezziwhom2` | `1` |
| `otherSponsor` | `#mezziwhom3` | `2` |

Then click Далее (`#next_button`).

**FR-2 (APPROVED).** After paidBy + Далее, the automation SHALL **not** treat an immediate «Данные для договора» progress marker as success. While progress remains «Расходы», it SHALL wait for the branch page indicated by `paidBy` (field selectors below). Contract-data is the success bar only after means (and other-sponsor when applicable) complete.

**FR-3 (APPROVED) — Branch A `paidBy: applicant`.** After paidBy next, wait until applicant means controls are ready (`#mezzi1`…`#mezzi6` and/or `#mezzi`). Select **exactly one** checkbox mapped from required `means`. Click `#next_button`. Then wait for advance to «Данные для договора».

Applicant means mapping:

| `means` | DOM id |
| --- | --- |
| `cash` | `#mezzi1` |
| `travelersChecks` | `#mezzi2` |
| `creditCard` | `#mezzi3` |
| `prepaidLodging` | `#mezzi4` |
| `prepaidTransport` | `#mezzi5` |
| `other` | `#mezzi6` |

**FR-4 (APPROVED) — Branch B `paidBy: invitingParty`.** After paidBy next, wait until **sponsor** means controls are ready (`#sponsor_mezzi1`…`#sponsor_mezzi5`). Do **not** use applicant `#mezzi*` on this branch (HTML SoT over alternate wording). Select **exactly one** checkbox mapped from required `sponsorMeans`. Click `#next_button`. Then wait for advance to «Данные для договора».

Sponsor means mapping (shared with Branch C):

| `sponsorMeans` | DOM id |
| --- | --- |
| `cash` | `#sponsor_mezzi1` |
| `allExpenses` | `#sponsor_mezzi2` |
| `transport` | `#sponsor_mezzi3` |
| `lodging` | `#sponsor_mezzi4` |
| `other` | `#sponsor_mezzi5` |

**FR-5 (APPROVED) — Branch C `paidBy: otherSponsor`.** After paidBy next:

1. Wait until other-sponsor field `#mezziwhomother` is ready.
2. Fill it from required `otherSponsorName`.
3. Click `#next_button`.
4. Wait for **sponsor** means `#sponsor_mezzi1`…`#sponsor_mezzi5` (**assumed** next page after other-sponsor; see Open risks).
5. Select **exactly one** checkbox from required `sponsorMeans` (same mapping as FR-4).
6. Click `#next_button`.
7. Wait for advance to «Данные для договора».

**FR-6 (APPROVED).** Intermediate readiness while «Расходы» stays current SHALL be detected via branch field selectors (`#mezzi*` / `#mezzi`, `#mezziwhomother`, `#sponsor_mezzi*`), not by assuming contract-data appears right after paidBy.

**FR-7 (APPROVED).** Request body `applicantOutcome` SHALL use domain string unions (not TypeScript `enum`) and conditional validation in the residence `ValidateIf` style:

```ts
applicantOutcome: {
  paidBy: 'applicant' | 'invitingParty' | 'otherSponsor',
  // required when paidBy === 'applicant'
  means?: 'cash' | 'travelersChecks' | 'creditCard' | 'prepaidLodging' | 'prepaidTransport' | 'other',
  // required when paidBy === 'invitingParty' OR paidBy === 'otherSponsor'
  sponsorMeans?: 'cash' | 'allExpenses' | 'transport' | 'lodging' | 'other',
  // required when paidBy === 'otherSponsor'
  otherSponsorName?: string,
}
```

Rules:

- `means` and `sponsorMeans` are **separate** enums (labels/DOM differ); do not fake applicant `#mezzi*` for the sponsor page.
- MVP is **single selection** (one enum value), not multi-select arrays.
- When `paidBy === 'applicant'`: `means` required; `sponsorMeans` / `otherSponsorName` not required.
- When `paidBy === 'invitingParty'`: `sponsorMeans` required; `means` / `otherSponsorName` not required.
- When `paidBy === 'otherSponsor'`: `otherSponsorName` and `sponsorMeans` required; `means` not required.

**FR-8 (APPROVED).** `otherSponsorName` SHALL be validated at least with `@IsString` and `@IsNotEmpty`. The Italy VMS field title documents allowed charset: Latin letters, digits, space, and `_.,"'()-#*`. Document that charset for clients; a regex matching the title is optional if sibling residence string fields remain looser (`@IsString` / `@IsNotEmpty` only).

**FR-9 (APPROVED).** When the full branch completes and progress shows «Данные для договора» as current (same class of marker as prior steps), HTTP `advanced` SHALL be `true` and `validationErrors` SHALL not include an Applicant Outcome / means failure. When any readiness, fill, select, or advance step fails, `advanced` SHALL be `false` and a clear message SHALL appear in `validationErrors` (same result-shape pattern as residence/trip-data).

**FR-10 (APPROVED).** Behavior SHALL extend existing start-form files under `apps/italy-workflow/src/modules/start-form/` (utils, DTO, types, selectors, timing, service mapping). No new Nest module; no `packages/*`; no migrations, events, auth, or frontend; no `*.spec.ts` / `*.test.ts`.

## 4. Non-functional requirements

**NFR-1. Performance.** Step waits and action timeouts SHALL reuse the module’s existing timing style (poll interval + bounded deadline), comparable to residence/trip-data and the shipped paidBy waits. Multiple branch waits (other-sponsor then sponsor means) stay in that same class.

**NFR-2. Security / PII.** `otherSponsorName` is a free-text sponsor identifier and SHALL be treated as potentially identifying third-party data in logs: avoid dumping full values in routine phase logs beyond existing start-form PII practice; do not add new retention or encryption rules. `paidBy` / `means` / `sponsorMeans` are non-PII categorical choices. Existing passport/mailbox handling is unchanged.

**NFR-3. Observability.** Phase logging SHALL cover paidBy and each branch phase (e.g. means ready / select / next, other-sponsor fill / next, sponsor-means ready / select / next / end) in the same style as `phase=residence-*` / `phase=trip-data-*` so operators can see where the run stopped.

**NFR-4. Backwards compatibility.** Extending `applicantOutcome` with conditional required fields is a **breaking** request-body change relative to the paidBy-only MVP. Callers that previously sent only `paidBy` MUST also send the branch field(s) for that `paidBy`; omission SHALL fail validation (400). Response shape (`ItalyVmsStartFormResult`) stays the same fields; `advanced: true` now means “past expenses **including** means / other-sponsor follow-on toward contract data.”

**NFR-5. Verification.** No `*.spec.ts` / `*.test.ts`. Verify by starting the service locally and calling HTTP on `http://127.0.0.1:8102/api/italy-vms/start-form` (e.g. `pnpm --filter @vises/italy-vms-start-form start:dev`). Record status and body against acceptance criteria. Lint/typecheck still apply. **DTO 400 paths are required acceptance** even if a live browser run is blocked earlier.

## 5. Data model impact

- No database entities, TypeORM migrations, or RabbitMQ events.
- In-memory / DTO only: extend nested `applicantOutcome` on `StartFormRequestDto` with conditional `means`, `sponsorMeans`, `otherSponsorName` (unions / `as const`, not `enum`).
- Sensitive field: `otherSponsorName` (third-party name text) — see NFR-2.
- No other new sensitive fields.

## 6. API surface

**Endpoint (unchanged path):** `POST /api/italy-vms/start-form`  
**Auth:** none beyond whatever the service already uses for local/dev (no new auth for this feature).

### Request body (delta vs paidBy-only MVP)

Existing top-level fields remain required as today. `applicantOutcome` remains required; shape:

```ts
applicantOutcome: {
  paidBy: 'applicant' | 'invitingParty' | 'otherSponsor',
  means?: 'cash' | 'travelersChecks' | 'creditCard' | 'prepaidLodging' | 'prepaidTransport' | 'other',
  sponsorMeans?: 'cash' | 'allExpenses' | 'transport' | 'lodging' | 'other',
  otherSponsorName?: string,
}
```

Validation (class-validator, `ValidateIf` like residence):

| Condition | Expected |
| --- | --- |
| Missing `applicantOutcome` or invalid/missing `paidBy` | HTTP 400 |
| `paidBy: 'applicant'` without valid `means` | HTTP 400 |
| `paidBy: 'invitingParty'` without valid `sponsorMeans` | HTTP 400 |
| `paidBy: 'otherSponsor'` without non-empty `otherSponsorName` or without valid `sponsorMeans` | HTTP 400 |
| Illegal enum string for `means` / `sponsorMeans` | HTTP 400 |
| Extra unknown properties | Follow existing DTO / forbidUnknownValues policy of the module |

DTO types stay in the start-form module (not `packages/contracts`, per APPROVED scope: no `packages/*`).

### Response body (unchanged shape)

`ItalyVmsStartFormResult`:

- `advanced: boolean` — `true` only if progress reaches «Данные для договора» **after** completing the applicable means / other-sponsor steps
- `startUrl`, `finalUrl`, `pageTitle`
- `selectedCenter`, `selectedVisaType`, `applicantCount`, `mailboxAddress`
- `validationErrors: string[]` — empty on full success through this step; otherwise includes step failure reason(s)

### Error responses

| Condition | Expected |
| --- | --- |
| Invalid / missing `applicantOutcome` or branch fields | HTTP 400 (class-validator) |
| Browser / page failure during the step | HTTP 200 with `advanced: false` and message(s) in `validationErrors` (same pattern as sibling steps), unless the service already surfaces browser failures differently—preserve existing service error mapping |
| Branch page not ready / fill or select fails / next did not reach contract-data | `advanced: false` + descriptive validation error string |

## 7. Edge cases and error handling

1. **Paid-by never ready** after residence next → do not click next blindly; `advanced: false` with readiness failure.
2. **After paidBy next, wrong or missing branch UI** (e.g. expected `#mezzi*` but only `#sponsor_mezzi*` or vice versa) → do not click `#mezzi*` for sponsor pages; fail readiness / selection with a clear message; `advanced: false`.
3. **Other-sponsor fill fails** (detached/hidden `#mezziwhomother`) → `advanced: false` with fill failure message.
4. **Means / sponsor-means click fails** or more than one checkbox would be needed → MVP selects exactly one mapped id; failure → `advanced: false`.
5. **Next clicked but progress stays on «Расходы»** (validation tip, overlay, silent reject) → `advanced: false` with advance failure; reuse existing validation-tip / page-error collectors if already wired for sibling steps.
6. **Default-checked paidBy radio** (`#mezziwhom1` in capture): still explicitly select according to `paidBy`.
7. **Live routing drift** for invitingParty or post–otherSponsor means DOM (Open risks): surface as `advanced: false`; do not invent alternate checkbox sets in this extension.
8. **Charset-rejected `otherSponsorName` on the live site** after DTO accepts a looser string → advance failure / validation tip collection; optional DTO regex may reduce this class of failure but is not required if residence strings stay looser.

## 8. Out of scope

- Multi-applicant expenses loop («Расходы заявителя ( n / m )»)
- Automating steps after «Данные для договора» (contract data fill, slot selection, confirmation)
- `apps/web` or any frontend UI for this step
- Database migrations, entities, RabbitMQ events, shared `packages/*` contracts
- Auth, billing, or role changes
- Multi-select means / sponsorMeans arrays (MVP: single enum)
- Unifying applicant and sponsor means into one enum or remapping sponsor UI onto `#mezzi*`
- Unit/integration `*.spec.ts` / `*.test.ts` files
- Changing form URL discovery, mailbox, passport, trip-data, or residence field semantics except chaining through this extended expenses flow
- New Nest module outside existing `start-form/`

## 9. Non-goals

- Designing a new automation architecture or shared browser framework
- Making `applicantOutcome` or branch fields optional for old paidBy-only clients
- Scraping or asserting Russian label text beyond selectors and progress `title` attributes already used by the module
- Perfect parity with every possible live-site conditional field beyond captured HTML SoT
- Resolving live invitingParty / post–otherSponsor routing uncertainty before shipping (document as risk; fail closed with `advanced: false`)

## 10. Acceptance criteria

| ID | Criterion | Maps to |
| --- | --- | --- |
| AC-1 | Valid body with `paidBy: "applicant"` and valid `means`: select `#mezziwhom1`, next, select mapped `#mezziN`, next; when site advances, `advanced: true` with no Applicant Outcome / means failure in `validationErrors` | FR-1–FR-3, FR-9 |
| AC-2 | Valid body with `paidBy: "invitingParty"` and valid `sponsorMeans`: select `#mezziwhom2`, next, select mapped `#sponsor_mezziN` (**not** `#mezzi*`), next; on success `advanced: true` | FR-1, FR-4, FR-9 |
| AC-3 | Valid body with `paidBy: "otherSponsor"`, non-empty `otherSponsorName`, and valid `sponsorMeans`: select `#mezziwhom3`, next, fill `#mezziwhomother`, next, select mapped `#sponsor_mezziN`, next; on success `advanced: true` | FR-1, FR-5, FR-9 |
| AC-4 | Request without `applicantOutcome`, illegal `paidBy`, or missing/invalid branch field(s) for the chosen `paidBy` is rejected with HTTP 400 | FR-7, FR-8 |
| AC-5 | After paidBy next alone, automation waits for means / other-sponsor selectors while «Расходы» is current; it does **not** declare success solely because contract-data might briefly appear or be assumed next | FR-2, FR-6 |
| AC-6 | When any branch page is not ready, fill/select fails, or progress never reaches «Данные для договора» after means completion, response has `advanced: false` and a non-empty explanatory `validationErrors` entry | FR-9 |
| AC-7 | Progress success detection uses a selector for «Данные для договора» (current progress) **after** the branch completes, not only disappearance of paidBy radios | FR-2, FR-9 |
| AC-8 | Verified via local HTTP call to `http://127.0.0.1:8102/api/italy-vms/start-form` against a running start-form service; DTO 400 cases from AC-4 are required even if live browser is blocked; no new `*.spec.ts` / `*.test.ts` | NFR-5, FR-10 |

## 11. Open questions / risks

**Open questions that block FRs:** none (decisions 1–10 APPROVED 2026-11-28).

**Open risks (do not block FR acceptance; may spawn a follow-up):**

1. Live Italy VMS may route `invitingParty` after paidBy next to a different DOM than captured `sponsor_means.html` (`#sponsor_mezzi*`). If so, Branch B fails closed (`advanced: false`) until a new capture updates selectors.
2. After `otherSponsor` name + Далее, live site might show applicant `#mezzi*` instead of `#sponsor_mezzi*`. Spec **assumes** sponsor means (HTML title «Средства спонсора»); mismatch → readiness/selection failure until corrected.
3. Multi-applicant «Расходы заявителя ( n / m )» loops remain unevidenced and out of scope.
4. Optional charset regex for `otherSponsorName` may be added later if live validation tips become common; not required for this extension if residence strings stay `@IsString` / `@IsNotEmpty` only.

## 12. Sensitive paths

| Path | Handling |
| --- | --- |
| Auth / roles | No change; no new auth |
| Migrations / DB | None |
| PII | `otherSponsorName` is third-party identifying text; avoid unnecessary log dumps; existing passport/email handling unchanged |
| Event schemas | None |
| Public / HTTP contract | Breaking extension of required `applicantOutcome` with conditional fields; document for API clients; response shape unchanged |
| External site selectors | Depend on Italy VMS DOM ids (`#mezziwhom*`, `#mezzi*`, `#mezziwhomother`, `#sponsor_mezzi*`) and progress `title` attributes; DOM / routing drift → operational failure via `advanced: false` |
