# Spec — Italy VMS start-form Arrangement («Оформление») after means

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-arrangement` |
| Prior pack | [`docs/sdd/italy-vms-applicant-outcome/`](../italy-vms-applicant-outcome/) (means extension) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Date | 2026-11-28 |
| Status | Decisions 1–8 **APPROVED** |

## 1. Summary

After the Applicant Outcome / means branch completes and clicks Далее, automation SHALL land on the post-means applicants list, click «Оформить запись» (`tofinish`) once, wait for the arrangement («Оформление») person select (`#visa_text`), select the single option that matches the applicant’s Russian passport name and birth date, click Далее, and only then treat «Данные для договора» as the success marker. This pack redefines the means handoff so Arrangement owns the contract-data wait; no new request fields are introduced.

## 2. Actors and roles

| Actor | Role |
| --- | --- |
| API client | Calls `POST /api/italy-vms/start-form` with existing passport (and means) fields; no new Arrangement-specific body fields |
| Italy VMS start-form service | Runs browser automation against the live Italy VMS autoform |
| Italy VMS autoform (external) | Hosts post-means applicants list, arrangement person select, then «Данные для договора» |

No end-user web UI actor. No new auth roles.

## 3. Sequence (happy path)

1. Means / outcome branch completes and clicks Далее.
2. Wait until post-means applicants list is ready: `#mobile_order_top > input` with value containing `Оформить запись` and onclick containing `tofinish` (optional secondary: `#applist` / list heading).
3. Click that button **once**.
4. Wait until `#visa_text` is ready on the arrangement page.
5. Select the single matching non-placeholder option for this applicant; click `#next_button`.
6. Success when `td.pr_current[title="Данные для договора"]` is visible → `advanced: true`.

## 4. Functional requirements

**FR-1 (APPROVED — Decision 1).** After the means / Applicant Outcome branch completes and clicks Далее, the automation SHALL **not** wait for `td.pr_current[title="Данные для договора"]` (`contractDataCurrent`) as the means-end success marker. It SHALL instead wait for **post-means applicants list readiness**: shared selector `#mobile_order_top > input` (`ITALY_VMS_SELECTORS.applicantsListButton`) ready with **value** containing `Оформить запись` and **onclick** containing `tofinish`. Secondary list markers (`#applist` / list heading) MAY be used as supporting readiness signals. This **revises** means pack FR-9 / means-end success: Arrangement owns the subsequent wait for contract-data.

**FR-2 (APPROVED — Decision 2).** Readiness for the tofinish control SHALL use a **dedicated** ready-check. It SHALL **not** reuse passport `applicantsListButtonReady` (which requires `Следующий заявитель` + `addapp`). The CSS path remains the shared `applicantsListButton` selector; the semantic check is Arrangement-specific.

**FR-3 (APPROVED — Decisions 1–2).** When the tofinish button is ready, the automation SHALL click `#mobile_order_top > input` **exactly once**, then proceed to arrangement readiness. It SHALL NOT click the passport-era «Следующий заявитель» / `addapp` control as part of this step.

**FR-4 (APPROVED).** After the tofinish click, the automation SHALL wait until the arrangement page person control `#visa_text` is ready (visible / interactable under existing start-form wait style).

**FR-5 (APPROVED — Decisions 3–4).** The automation SHALL select **exactly one** option in `#visa_text` matching the current applicant, using passport data already on the request:

1. Build expected **Russian name prefix**: `passport.surnameRu` + space + `passport.givenNameRu` (trim; case-sensitive exact match on that Russian name portion as filled).
2. Prefer **full label match**: `{surnameRu} {givenNameRu}, {YYYY-MM-DD}` where `YYYY-MM-DD` is zero-padded from `passport.birthDate` (`year`-`month`-`day`).
3. **Exclude** options with value `0` (placeholder «--- выберите ---») or `-1` (proxy «на доверенное лицо»). Never select those values.
4. Among remaining options: if **zero** matches → fail with a clear validation message; if **more than one** match → fail with a clear validation message; if **exactly one** → select it.

**FR-6 (APPROVED).** After a successful single match selection, the automation SHALL click Далее (`#next_button` / existing next-button helper style).

**FR-7 (APPROVED — Decision 5).** HTTP `advanced` SHALL be `true` **only** after arrangement Далее when progress shows `td.pr_current[title="Данные для договора"]` (`contractDataCurrent`). When any list readiness, tofinish click, `#visa_text` readiness, match/select, next, or contract-data advance fails, `advanced` SHALL be `false` and a clear message SHALL appear in `validationErrors` (same result-shape pattern as residence / trip-data / means). Failures MUST NOT dump secrets or full PII in logs; avoid logging full applicant names beyond phase tags when avoidable.

**FR-8 (APPROVED — Decision 6).** The request body SHALL introduce **no new fields** for Arrangement. Matching uses existing `passport.surnameRu`, `passport.givenNameRu`, and `passport.birthDate`. Domain statuses / labels remain string unions or `as const` objects — no TypeScript `enum`.

**FR-9 (APPROVED — Decision 7).** Behavior SHALL extend existing start-form files under `apps/italy-workflow` start-form module (utils, selectors, timing, service orchestration, means-end handoff). No new Nest module; no `packages/*`; no migrations, events, auth, or frontend; no `*.spec.ts` / `*.test.ts`.

## 5. Non-functional requirements

**NFR-1. Performance.** Step waits and action timeouts SHALL reuse the module’s existing timing style (poll interval + bounded deadline), comparable to passport applicants-list, means, and sibling steps.

**NFR-2. Security / PII.** Passport Russian names and birth date are already handled for passport fill. Arrangement matching reuses them; routine phase logs SHALL avoid dumping full names or full option lists as secret/PII dumps. Do not add new retention or encryption rules.

**NFR-3. Observability.** Phase logging SHALL cover post-means list ready / tofinish click, arrangement `#visa_text` ready / select / next, and contract-data end, in the same style as `phase=residence-*` / means phases so operators can see where the run stopped without PII dumps.

**NFR-4. Readable flow / file separation.** Implementation (when planned) SHALL keep a straight-line sequence through list → arrangement → contract-data; follow one-concern-per-file and simple-readable-flow rules. No new public API, migration, event, or auth contract.

**NFR-5. Backwards compatibility.** No request-body schema change. Response shape (`ItalyVmsStartFormResult`) stays the same fields; `advanced: true` now means “past means **and** arrangement, with contract-data progress current,” superseding the means-pack interpretation that treated contract-data as the immediate post-means success bar.

**NFR-6. Verification (Decision 8).** No `*.spec.ts` / `*.test.ts`. Verify by starting the service locally and calling HTTP on `http://127.0.0.1:8102/api/italy-vms/start-form` (e.g. `pnpm --filter @vises/italy-vms-start-form start:dev`). Record status and body against acceptance criteria. Lint/typecheck still apply.

## 6. Data model impact

- No database entities, TypeORM migrations, or RabbitMQ events.
- No new DTO fields; reuse existing passport Russian name + birthDate.
- Sensitive fields involved: passport names / birth date (existing) — see NFR-2.
- No packages/contracts DTO changes.

## 7. API surface

**Endpoint (unchanged path):** `POST /api/italy-vms/start-form`  
**Auth:** none beyond whatever the service already uses for local/dev (no new auth for this feature).

### Request body

No delta for Arrangement. Existing required top-level fields (including `passport` with `surnameRu`, `givenNameRu`, `birthDate`, and means / `applicantOutcome` as already specified) remain as today.

### Response body (unchanged shape)

`ItalyVmsStartFormResult`:

- `advanced: boolean` — `true` only if progress reaches «Данные для договора» **after** arrangement Далее
- `startUrl`, `finalUrl`, `pageTitle`
- `selectedCenter`, `selectedVisaType`, `applicantCount`, `mailboxAddress`
- `validationErrors: string[]` — empty on full success through this step; otherwise includes step failure reason(s)

### Error responses

| Condition | Expected |
| --- | --- |
| Invalid / missing existing request fields (passport, means, etc.) | HTTP 400 (class-validator) — unchanged |
| Browser / page failure during Arrangement | HTTP 200 with `advanced: false` and message(s) in `validationErrors` (same pattern as sibling steps), unless the service already surfaces browser failures differently—preserve existing service error mapping |
| List / tofinish / `#visa_text` not ready; 0 or multiple matches; next did not reach contract-data | `advanced: false` + descriptive validation error string (no secret/PII dumps) |

## 8. Edge cases and error handling

1. **Means next lands on list but tofinish never ready** (wrong label / `addapp` only / timeout) → do not click blindly; `advanced: false` with list readiness failure.
2. **Click tofinish but `#visa_text` never ready** → `advanced: false` with arrangement readiness failure.
3. **Zero matching options** among non-excluded `#visa_text` options → clear validation message; `advanced: false`; do not select placeholder or proxy.
4. **Multiple matching options** among non-excluded options → clear validation message; `advanced: false`; do not pick arbitrarily.
5. **Only placeholder `0` and/or proxy `-1` present** → treat as zero applicant matches; fail closed.
6. **Next clicked but progress never shows contract-data current** (validation tip, overlay, silent reject) → `advanced: false` with advance failure; reuse existing validation-tip / page-error collectors if already wired for sibling steps.
7. **Live label casing / spacing drift** on Russian name portion → case-sensitive exact match on filled `surnameRu` / `givenNameRu` (trim); mismatch → 0 matches → fail closed (see Open risks).
8. **No HTML capture after arrangement Далее** → success detection relies on progress title `contractDataCurrent` as source of truth (assumed SoT); see Open risks.

## 9. Out of scope

- Multi-applicant loops / repeating arrangement for several people
- Selecting proxy person (`value="-1"` / «на доверенное лицо»)
- Automating steps after «Данные для договора» (contract data fill, slot selection, confirmation)
- `apps/web` or any frontend UI for this step
- Database migrations, entities, RabbitMQ events, shared `packages/*` contracts
- Auth, billing, or role changes
- New request body fields for Arrangement
- Unit/integration `*.spec.ts` / `*.test.ts` files
- Changing form URL discovery, mailbox, passport fill, trip-data, residence, or means field semantics except chaining means-end handoff into this Arrangement sequence
- New Nest module outside existing start-form

## 10. Non-goals

- Designing a new automation architecture or shared browser framework
- Capturing or asserting full post-arrangement HTML beyond the progress `title` success marker
- Soft / fuzzy name matching (transliteration, case-insensitive, or partial) beyond the APPROVED exact Russian-name + preferred full-label rule
- Automating «Следующий заявитель» / `addapp` as part of Arrangement

## 11. Acceptance criteria

| ID | Criterion | Maps to |
| --- | --- | --- |
| AC-1 | After means completes, automation reaches the post-means applicants list and clicks tofinish **once** (value contains `Оформить запись`, onclick contains `tofinish`), then arrives on arrangement | FR-1–FR-3 |
| AC-2 | Automation waits until `#visa_text` is ready before selecting | FR-4 |
| AC-3 | Selects the single matching Russian-name option (prefer full `{surnameRu} {givenNameRu}, {YYYY-MM-DD}`); fails with clear `validationErrors` if zero or multiple matches among non-excluded options; never selects `0` or `-1` | FR-5 |
| AC-4 | After selection, clicks `#next_button` | FR-6 |
| AC-5 | `advanced: true` only when `td.pr_current[title="Данные для договора"]` is current after arrangement Далее; otherwise `advanced: false` with explanatory `validationErrors` and no secret/PII dumps in logs | FR-7 |
| AC-6 | No new request fields; matching uses existing passport Russian names + birthDate | FR-8 |
| AC-7 | Means-end no longer requires waiting for contract-data; Arrangement owns that wait | FR-1, FR-7 |
| AC-8 | Verified via local HTTP call to `http://127.0.0.1:8102/api/italy-vms/start-form` against a running start-form service; no new `*.spec.ts` / `*.test.ts` | NFR-6, FR-9 |

## 12. Open questions / risks

**Open questions that block FRs:** none (decisions 1–8 APPROVED 2026-11-28).

**Open risks (do not block FR acceptance; may spawn a follow-up):**

1. **Live label casing / spacing.** Captured fixture uses `Пурпл Доброслов, 1994-03-04`. Match is case-sensitive exact on the Russian name portion as filled. Live site drift (extra spaces, different casing, missing birth date in label) → 0 or ambiguous matches → fail closed until SoT/update.
2. **No post-arrangement HTML capture.** There is no fixture after `arrangement_10` + Далее. Progress title `td.pr_current[title="Данные для договора"]` is the **assumed** success SoT; if live routing skips or renames that marker, runs fail with `advanced: false` until a new capture updates the marker.
3. **Shared CSS path, dual semantics.** `#mobile_order_top > input` is also used for passport `addapp`. Wrong ready-check reuse would click «Следующий заявитель» instead of tofinish — mitigated by FR-2 dedicated check, still an operational risk if labels change.
4. **Means pack docs drift.** Means `02-spec-means.md` FR-9 still describes contract-data as immediate post-means success; this pack **supersedes** that handoff for implementation. Means docs may need a follow-up note when Arrangement ships.

## 13. Sensitive paths

| Path | Handling |
| --- | --- |
| Auth / roles | No change; no new auth |
| Migrations / DB | None |
| PII | Passport Russian names + birth date used for `#visa_text` match; avoid unnecessary full-name log dumps; existing passport handling unchanged |
| Event schemas | None |
| Public / HTTP contract | No new request fields; response shape unchanged; semantic meaning of `advanced: true` extends through arrangement to contract-data |
| External site selectors | Depend on Italy VMS DOM (`#mobile_order_top > input` + tofinish semantics, `#visa_text`, `#next_button`, `contractDataCurrent`); DOM / label drift → operational failure via `advanced: false` |
