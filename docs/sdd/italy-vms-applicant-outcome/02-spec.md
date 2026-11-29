# Spec — Italy VMS start-form Applicant Outcome (Расходы заявителя)

## 1. Summary

Extend the Italy VMS start-form automation so that after the residence/accommodation step succeeds, the flow fills the «Расходы заявителя» (Applicant Outcome / expenses) step and advances to «Данные для договора». The caller supplies who pays applicant expenses via a nested `applicantOutcome.paidBy` field; the automation selects the matching radio and clicks Далее. Success means the progress bar has left «Расходы» and shows «Данные для договора» as current (or equivalent advance signal consistent with prior steps).

## 2. Actors and roles

| Actor | Role |
| --- | --- |
| API client | Calls `POST /api/italy-vms/start-form` with a complete start-form body including `applicantOutcome` |
| Italy VMS start-form service | Runs browser automation against the live Italy VMS autoform |
| Italy VMS autoform (external) | Hosts the multi-step form; this feature targets the «Расходы» progress step |

No end-user web UI actor for this feature. No new auth roles.

## 3. Functional requirements

**FR-1.** After residence advances onto the expenses step, the automation SHALL wait until the Applicant Outcome step is ready: progress marker `td.pr_current[title="Расходы"]` and/or the paid-by radio group is interactable (`#mezziwhom1`, `#mezziwhom2`, or `#mezziwhom3` visible).

**FR-2.** The request body SHALL include a required nested object `applicantOutcome` on `StartFormRequestDto` with required field `paidBy` whose allowed values are exactly `'applicant' | 'invitingParty' | 'otherSponsor'`.

**FR-3.** The automation SHALL select exactly one radio according to `paidBy`:

| `paidBy` | DOM id | Form value |
| --- | --- | --- |
| `applicant` | `#mezziwhom1` | `0` |
| `invitingParty` | `#mezziwhom2` | `1` |
| `otherSponsor` | `#mezziwhom3` | `2` |

**FR-4.** After selecting the radio, the automation SHALL click Далее (`#next_button`) to leave the Applicant Outcome step.

**FR-5.** The automation SHALL treat the step as advanced only when the flow has successfully left «Расходы» toward «Данные для договора», detected via a progress marker for that title (e.g. `td.pr_current[title="Данные для договора"]`), consistent with how prior steps detect advance.

**FR-6.** When Applicant Outcome advances successfully, the HTTP result `advanced` SHALL be `true` and `validationErrors` SHALL not include an Applicant Outcome failure message. When the step fails to become ready, to select, or to advance, `advanced` SHALL be `false` and a clear failure message SHALL appear in `validationErrors` (same result-shape pattern as residence/trip-data).

**FR-7.** All three `paidBy` options SHALL be supported on day one as radio selection only; no additional sponsor/detail fields SHALL be filled or required in this MVP.

**FR-8.** Behavior SHALL follow the existing start-form orchestration pattern (wait ready → act → click next → wait advanced) used by residence and trip-data inside `apps/italy-workflow` `src/modules/start-form/`. No new public package, migration, event schema, or auth model.

## 4. Non-functional requirements

**NFR-1. Performance.** Step waits and action timeouts SHALL reuse the module’s existing timing style (poll interval + bounded deadline), comparable to residence/trip-data advance waits. No new SLA beyond “same class of timeouts as sibling steps.”

**NFR-2. Security / PII.** `paidBy` is a non-PII categorical choice. No new credentials, encryption, or retention rules. Existing start-form handling of mailbox and passport PII is unchanged.

**NFR-3. Observability.** Phase logging SHALL include Applicant Outcome phases (e.g. ready / select / next / end) in the same style as `phase=residence-*` / `phase=trip-data-*` so operators can see where the run stopped.

**NFR-4. Backwards compatibility.** Adding required `applicantOutcome` is a **breaking** request-body change for callers of `POST /api/italy-vms/start-form`. Callers MUST send the new object; omission SHALL fail validation (400). Response shape (`ItalyVmsStartFormResult`) stays the same fields; only the meaning of `advanced: true` extends to “past Applicant Outcome toward contract data.”

**NFR-5. Verification.** No `*.spec.ts` / `*.test.ts`. Verify by starting the service locally (`pnpm --filter @vises/italy-vms-start-form start:dev`) and calling the HTTP API; record status and body against acceptance criteria. Lint/typecheck still apply.

## 5. Data model impact

- No database entities, TypeORM migrations, or RabbitMQ events.
- In-memory / DTO only: new nested request shape under `StartFormRequestDto`:
  - `applicantOutcome: { paidBy: 'applicant' | 'invitingParty' | 'otherSponsor' }`
- Status/role values as string unions (or `as const`), not TypeScript `enum`.
- No sensitive fields added beyond existing start-form PII.

## 6. API surface

**Endpoint (unchanged path):** `POST /api/italy-vms/start-form`  
**Auth:** none beyond whatever the service already uses for local/dev (no new auth for this feature).

### Request body (delta)

Existing fields (`visaCenter`, `visaType`, `applicantCount`, `passport`, `tripData`, `residence`) remain required as today.

**Added (required):**

```ts
applicantOutcome: {
  paidBy: 'applicant' | 'invitingParty' | 'otherSponsor';
}
```

Validation:

- Missing `applicantOutcome` → 400
- Missing or invalid `paidBy` → 400
- No other `applicantOutcome` properties required or accepted for MVP behavior (extra unknown properties follow existing DTO validation policy of the module)

### Response body (unchanged shape)

`ItalyVmsStartFormResult`:

- `advanced: boolean` — `true` only if Applicant Outcome advanced to «Данные для договора» (this feature’s success bar)
- `startUrl`, `finalUrl`, `pageTitle`
- `selectedCenter`, `selectedVisaType`, `applicantCount`, `mailboxAddress`
- `validationErrors: string[]` — empty on full success through this step; otherwise includes step failure reason(s)

### Error responses

| Condition | Expected |
| --- | --- |
| Invalid / missing `applicantOutcome` or `paidBy` | HTTP 400 (class-validator) |
| Browser / page failure during the step | HTTP 200 with `advanced: false` and message(s) in `validationErrors` (same pattern as sibling steps), unless the service already surfaces browser failures differently—preserve existing service error mapping |
| Radio not ready / next did not advance | `advanced: false` + descriptive validation error string |

DTO types for this nesting live in the start-form module (not `packages/contracts` for this MVP, per approved decision: no `packages/*`).

## 7. Edge cases and error handling

1. **Expenses step never ready** after residence next → do not click next blindly; return `advanced: false` with a readiness failure message.
2. **Radio click fails** (detached/hidden) → `advanced: false` with a selection failure message.
3. **Next clicked but progress stays on «Расходы»** (validation tip, overlay, or silent reject) → `advanced: false` with an advance failure message; capture existing validation-tip / page-error collectors if already wired for sibling steps.
4. **Default-checked radio** (`#mezziwhom1` is checked in capture): still explicitly select according to `paidBy` so non-default values work and default is deterministic.
5. **All three options** must work; choosing `invitingParty` or `otherSponsor` must not require fields that are absent from the captured HTML.
6. If the live page injects **extra fields** after selecting `mezziwhom2` or `mezziwhom3`, MVP still only selects the radio and clicks Далее; failure to advance due to those fields is reported as advance failure (see Open questions / risks)—not partially filled.

## 8. Out of scope

- Filling any sponsor name, address, or other detail fields for inviting party / other sponsor
- `apps/web` or any frontend UI for this step
- Database migrations, entities, RabbitMQ events, shared `packages/*` contracts
- Auth, billing, or role changes
- Automating steps after «Данные для договора» (contract data, slot selection, confirmation)
- Multi-applicant expense screens beyond the captured «1 / 1» single-applicant page (follow-up if multi-applicant expenses appear)
- Unit/integration `*.spec.ts` / `*.test.ts` files
- Changing form URL discovery, mailbox, passport, trip-data, or residence field semantics except chaining into this step

## 9. Non-goals

- Designing a new automation architecture or shared browser framework
- Making `applicantOutcome` optional for backwards-compatible clients in this MVP
- Scraping or asserting Russian label text beyond selectors and progress `title` attributes already used by the module
- Perfect parity with every possible live-site conditional field for sponsors

## 10. Acceptance criteria

| ID | Criterion | Maps to |
| --- | --- | --- |
| AC-1 | With a valid body including `applicantOutcome.paidBy: "applicant"`, after residence success the run selects `#mezziwhom1`, clicks `#next_button`, and returns `advanced: true` with empty Applicant Outcome errors when the site advances | FR-1–FR-6 |
| AC-2 | Same as AC-1 for `paidBy: "invitingParty"` → `#mezziwhom2` | FR-3, FR-7 |
| AC-3 | Same as AC-1 for `paidBy: "otherSponsor"` → `#mezziwhom3` | FR-3, FR-7 |
| AC-4 | Request without `applicantOutcome` or with illegal `paidBy` is rejected with HTTP 400 | FR-2 |
| AC-5 | When the expenses step does not become ready or does not leave «Расходы» for «Данные для договора», response has `advanced: false` and a non-empty explanatory `validationErrors` entry | FR-5, FR-6 |
| AC-6 | Progress advance detection uses a selector for «Данные для договора» (current progress), not only disappearance of expenses radios | FR-5 |
| AC-7 | Verified via local HTTP call to `POST /api/italy-vms/start-form` against a running `start:dev` service; no new `*.spec.ts` / `*.test.ts` | NFR-5, FR-8 |

## 11. Open questions

None that block MVP requirements (decisions 1–7 are approved).

**Open risks (do not block FR acceptance; may spawn a follow-up):**

1. Live Italy VMS may show additional required fields after selecting `#mezziwhom2` or `#mezziwhom3` that are absent from `applicant_outcome.html`. If so, radio-only MVP may fail to advance for those options until a follow-up captures and fills those fields.
2. Multi-applicant «Расходы заявителя ( n / m )» loops are not evidenced in the capture; behavior for `applicantCount > 1` on this step is unknown and out of scope until observed.

## 12. Sensitive paths

| Path | Handling |
| --- | --- |
| Auth / roles | No change; no new auth |
| Migrations / DB | None |
| PII | No new PII fields; existing passport/email handling unchanged |
| Event schemas | None |
| Public / HTTP contract | Breaking request addition of required `applicantOutcome`; document for API clients; response shape unchanged |
| External site selectors | Depend on Italy VMS DOM ids and progress `title` attributes; treat site DOM drift as operational failure via `advanced: false` |
