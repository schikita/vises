# Spec — Italy VMS start-form Contract data («Данные для договора») after Arrangement

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-contract-data` |
| Prior pack | [`docs/sdd/italy-vms-arrangement/`](../italy-vms-arrangement/) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Date | 2026-11-28 |
| Status | Decisions 1–9 **APPROVED** |

## 1. Summary

After Arrangement lands on «Данные для договора», automation SHALL wait until the contract-data form is ready, fill four editable `#info_*` fields from the existing `passport` DTO, verify the issue-date value stuck as zero-padded `ДД.ММ.ГГГГ`, click Далее once, and treat overall success only when progress shows «Выбор даты записи» as current. No new request fields; Arrangement’s end wait on contract-data readiness remains the handoff; this pack owns fill, next, and the redefined overall `advanced` marker.

## 2. Actors and roles

| Actor | Role |
| --- | --- |
| API client | Calls `POST /api/italy-vms/start-form` with existing `passport` (and prior step) fields; no new Contract-data-specific body fields |
| Italy VMS start-form service | Runs browser automation against the live Italy VMS autoform |
| Italy VMS autoform (external) | Hosts «Данные для договора» after Arrangement, then «Выбор даты записи» |

No end-user web UI actor. No new auth roles.

## 3. Decisions (APPROVED)

| ID | Decision |
| --- | --- |
| **DEC-1** | Feature id `italy-vms-contract-data`; docs under `docs/sdd/italy-vms-contract-data/`. |
| **DEC-2** | Reuse existing `body.passport` fields — **no** new public API: `passportNumber` → `#info_passnum`; `issuedOn` → `#info_passdate`; `issuedBy` → `#info_rupasswhere` (TEXT, not country select); `homeAddress` → `#info_address`. |
| **DEC-3** | Arrangement keeps its end wait on `contractDataCurrent` as readiness / handoff. This pack owns fill + next + new overall `advanced`. |
| **DEC-4** | Overall HTTP `advanced: true` **only** when progress shows `td.pr_current[title="Выбор даты записи"]` after contract-data Далее (selector name e.g. `appointmentDateCurrent`). Fail closed if not. |
| **DEC-5** | Date fill for `#info_passdate`: prefer type keys `DDMMYYYY` + Escape (trip-data / residence pattern) because the HTML capture has **no** `ui-datepicker-trigger` sibling; verify `inputValue` is zero-padded `ДД.ММ.ГГГГ`. If the date does not stick → `advanced: false`, do **not** click Далее. |
| **DEC-6** | Text fields via existing `typeIntoField`. Fill order: passnum → passdate → rupasswhere → address → next once. |
| **DEC-7** | Do not fill read-only name/phone labels (`#info_rulname`, `#info_rufname`, `#info_rumname`, `#info_phone`). Do not click `#back_button`. |
| **DEC-8** | Stay in `apps/italy-workflow` start-form module. New helpers in one `italy-vms-contract-data.utils.ts`. Straight-line in browser utils after arrangement success. No registries. No `*.spec.ts`. Verify via local `POST /api/italy-vms/start-form`. |
| **DEC-9** | Semantic risk accepted: same DTO fields were used earlier for foreign passport (`#rupassnum` / country `#passwhere`); product accepts reuse for this RF-contract form. Document as accepted risk, not a blocker. |

## 4. Sequence (happy path)

1. Arrangement completes and waits until `td.pr_current[title="Данные для договора"]` (`contractDataCurrent`) is ready (Arrangement-owned handoff; unchanged meaning for that wait).
2. Contract-data step waits until the form is ready: `contractDataCurrent` and/or `#info_passnum` visible / interactable.
3. Fill `#info_passnum` from `passport.passportNumber` via `typeIntoField`.
4. Fill `#info_passdate` from `passport.issuedOn` by typing zero-padded `DDMMYYYY` keys + Escape; read `inputValue`; proceed only if equal to zero-padded `ДД.ММ.ГГГГ`.
5. Fill `#info_rupasswhere` from `passport.issuedBy` (as text) via `typeIntoField`.
6. Fill `#info_address` from `passport.homeAddress` via `typeIntoField`.
7. Click `#next_button` **once**; never `#back_button`.
8. Success when `td.pr_current[title="Выбор даты записи"]` is visible → overall `advanced: true`.

## 5. Functional requirements

**FR-1 (APPROVED — DEC-3).** After Arrangement success / handoff, the automation SHALL wait until the contract-data form is ready: progress `td.pr_current[title="Данные для договора"]` (`contractDataCurrent`) and/or `#info_passnum` visible / interactable under existing start-form wait style. Arrangement’s own end wait on `contractDataCurrent` SHALL retain its readiness meaning; this pack SHALL NOT redefine that Arrangement wait marker.

**FR-2 (APPROVED — DEC-2, DEC-6).** The automation SHALL fill the four editable contract-data fields from existing passport DTO values, in this order, using existing `typeIntoField` for text:

| Order | DTO field | Selector |
| --- | --- | --- |
| 1 | `passport.passportNumber` | `#info_passnum` |
| 2 | `passport.issuedOn` | `#info_passdate` (see FR-3) |
| 3 | `passport.issuedBy` | `#info_rupasswhere` (plain text; not a select) |
| 4 | `passport.homeAddress` | `#info_address` |

It SHALL **not** reuse early passport-data selectors `#rupassnum`, `#passdate`, `#passwhere`, or `#fulladdress` for this step.

**FR-3 (APPROVED — DEC-5).** For `#info_passdate`, the automation SHALL type digit keys `DDMMYYYY` (zero-padded day and month from `passport.issuedOn`) via `typeIntoField`, then press Escape (trip-data / residence pattern). It SHALL then read `inputValue` and require zero-padded `ДД.ММ.ГГГГ` (e.g. day `10`, month `10`, year `2020` → `10.10.2020`). If the value does not stick, the run SHALL set `advanced: false`, record a clear message in `validationErrors`, and SHALL **not** click `#next_button`.

**FR-4 (APPROVED — DEC-6, DEC-7).** After a successful sticky date check and the remaining text fills, the automation SHALL click Далее (`#next_button` / existing next-button helper style) **exactly once**. It SHALL NOT click `#back_button`. It SHALL NOT type into or otherwise alter read-only labels `#info_rulname`, `#info_rufname`, `#info_rumname`, or `#info_phone`.

**FR-5 (APPROVED — DEC-4).** HTTP `advanced` SHALL be `true` **only** after contract-data Далее when progress shows `td.pr_current[title="Выбор даты записи"]` (selector name e.g. `appointmentDateCurrent`). When any readiness, fill, date-sticky, next, or appointment-date advance fails, `advanced` SHALL be `false` and a clear message SHALL appear in `validationErrors` (same result-shape pattern as residence / trip-data / arrangement). Failures MUST NOT dump secrets or full PII in logs.

**FR-6 (APPROVED — DEC-3, DEC-4).** Arrangement SHALL continue to land on / wait for contract-data readiness (`contractDataCurrent`) as its end marker. Overall browser-run `advanced: true` for the start-form HTTP result after this pack SHALL come from the appointment-date progress marker (FR-5), not from merely reaching contract-data.

**FR-7 (APPROVED — DEC-2, DEC-9).** The request body SHALL introduce **no new fields** for Contract data. Mapping reuses `passport.passportNumber`, `passport.issuedOn`, `passport.issuedBy`, and `passport.homeAddress`. Domain statuses / labels remain string unions or `as const` objects — no TypeScript `enum`. Semantic reuse of those fields after earlier foreign-passport fill is an **accepted risk** (DEC-9), not a requirement defect.

**FR-8 (APPROVED — DEC-8).** Behavior SHALL extend existing start-form files under `apps/italy-workflow` start-form module. New fill/wait helpers SHALL live in one `italy-vms-contract-data.utils.ts`. Orchestration SHALL remain straight-line after arrangement success. No registries / strategy maps; no new Nest module; no `packages/*`; no migrations, events, auth, or frontend; no `*.spec.ts` / `*.test.ts`.

## 6. Non-functional requirements

**NFR-1. Performance.** Step waits and action timeouts SHALL reuse the module’s existing timing style (poll interval + bounded deadline), comparable to arrangement, residence, and trip-data.

**NFR-2. Security / PII.** Passport number, issue date, issued-by text, and home address are already handled for passport fill. Contract-data fill reuses them; routine phase logs SHALL avoid dumping full passport numbers, addresses, or other PII. Do not add new retention or encryption rules.

**NFR-3. Observability.** Phase logging SHALL cover contract-data ready / fill / date-check / next / appointment-date end, in the same style as `phase=residence-*` / arrangement phases so operators can see where the run stopped without PII dumps.

**NFR-4. Readable flow / file separation.** Implementation (when planned) SHALL keep a straight-line sequence after arrangement; follow one-concern-per-file and simple-readable-flow rules. Helpers for this step share one `italy-vms-contract-data.utils.ts`. No new public API, migration, event, or auth contract.

**NFR-5. Backwards compatibility.** No request-body schema change. Response shape (`ItalyVmsStartFormResult`) stays the same fields; `advanced: true` now means “past arrangement **and** contract-data, with appointment-date progress current,” superseding Arrangement’s interpretation that treated contract-data current as overall success.

**NFR-6. Verification (DEC-8).** No `*.spec.ts` / `*.test.ts`. Verify by starting the service locally and calling HTTP on `http://127.0.0.1:8102/api/italy-vms/start-form` (e.g. `pnpm --filter @vises/italy-vms-start-form start:dev`). Record status and body against acceptance criteria. If the service or upstream dependencies cannot be started / reached, record an environment blocker — do not fall back to a spec file. Lint/typecheck still apply.

## 7. Data model impact

- No database entities, TypeORM migrations, or RabbitMQ events.
- No new DTO fields; reuse existing `passport` number / issuedOn / issuedBy / homeAddress.
- Sensitive fields involved: passport number, issue date, issued-by organization text, home address (existing) — see NFR-2.
- No packages/contracts DTO changes.

## 8. API surface

**Endpoint (unchanged path):** `POST /api/italy-vms/start-form`  
**Auth:** none beyond whatever the service already uses for local/dev (no new auth for this feature).

### Request body

No delta for Contract data. Existing required top-level fields (including `passport` with `passportNumber`, `issuedOn`, `issuedBy`, `homeAddress`, and prior steps as already specified) remain as today.

Field mapping for this step only:

| Request path | Contract-data control |
| --- | --- |
| `passport.passportNumber` | `#info_passnum` |
| `passport.issuedOn` `{ day, month, year }` | `#info_passdate` via typed `DDMMYYYY` + Escape → displayed `ДД.ММ.ГГГГ` |
| `passport.issuedBy` | `#info_rupasswhere` (text) |
| `passport.homeAddress` | `#info_address` |

### Response body (unchanged shape)

`ItalyVmsStartFormResult`:

- `advanced: boolean` — `true` only if progress reaches «Выбор даты записи» **after** contract-data Далее
- `startUrl`, `finalUrl`, `pageTitle`
- `selectedCenter`, `selectedVisaType`, `applicantCount`, `mailboxAddress`
- `validationErrors: string[]` — empty on full success through this step; otherwise includes step failure reason(s)

### Error responses

| Condition | Expected |
| --- | --- |
| Invalid / missing existing request fields (passport, prior steps, etc.) | HTTP 400 (class-validator) — unchanged |
| Browser / page failure during Contract data | HTTP 200 with `advanced: false` and message(s) in `validationErrors` (same pattern as sibling steps), unless the service already surfaces browser failures differently—preserve existing service error mapping |
| Form not ready; date did not stick; next did not reach appointment-date current | `advanced: false` + descriptive validation error string (no secret/PII dumps) |

## 9. Edge cases and error handling

1. **Contract-data never ready** after Arrangement wait → do not fill or click blindly; `advanced: false` with readiness failure.
2. **Date `inputValue` not sticky** after `DDMMYYYY` + Escape → `advanced: false`; do **not** click Далее.
3. **Next clicked but progress never shows appointment-date current** (validation tip, overlay, silent reject, captcha gate without progress change) → `advanced: false` with advance failure; reuse existing validation-tip / page-error collectors if already wired for sibling steps.
4. **Live site adds a datepicker trigger** not present in the capture → this pack still prefers typed keys + Escape (DEC-5); do not invent a datepicker-click path in this pack unless a follow-up decision changes DEC-5.
5. **Caller sends `issuedBy` as an English country label** intended for earlier `#passwhere` → product accepts reuse (DEC-9); live RF “кем выдан” may reject country-name text → advance / tip failure → `advanced: false` (accepted risk).
6. **Accidental reuse of `#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress`** → forbidden by FR-2; treat as implementation defect against AC-8.
7. **Back button or read-only labels interacted with** → forbidden by FR-4.

## 10. Out of scope

- Filling or automating «Выбор даты записи», captcha, slot confirmation, or any step after contract-data Далее
- Multi-applicant loops
- Filling read-only `#info_rulname` / `#info_rufname` / `#info_rumname` / `#info_phone`
- Clicking `#back_button`
- Changing Arrangement’s own end-wait meaning (`contractDataCurrent` readiness) except that overall HTTP `advanced` now comes from this pack’s appointment-date marker
- Changing early passport-data fill (`#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress`) semantics
- `apps/web` or any frontend UI for this step
- Database migrations, entities, RabbitMQ events, shared `packages/*` contracts
- Auth, billing, or role changes
- New request body fields for Contract data
- Unit/integration `*.spec.ts` / `*.test.ts` files
- New Nest module outside existing start-form

## 11. Non-goals

- Designing a new automation architecture or shared browser framework
- Soft / fuzzy mapping of `issuedBy` from country name to RF issuing authority text
- Automating captcha solve on `captcha_12`
- Reopening passport-pack datepicker-click design for `#info_passdate`

## 12. Acceptance criteria

| ID | Criterion | Maps to |
| --- | --- | --- |
| AC-1 | After Arrangement handoff, automation waits until contract-data form is ready (`contractDataCurrent` and/or `#info_passnum` visible) before filling | FR-1 |
| AC-2 | Fills `#info_passnum`, `#info_passdate`, `#info_rupasswhere`, `#info_address` from `passport.passportNumber`, `issuedOn`, `issuedBy`, `homeAddress` in that order via `typeIntoField` (date per AC-3); does **not** use `#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress` for this step | FR-2, FR-7, DEC-9 |
| AC-3 | `#info_passdate` is filled with typed `DDMMYYYY` + Escape; `inputValue` equals zero-padded `ДД.ММ.ГГГГ` before Далее | FR-3 |
| AC-4 | If date does not stick, run returns `advanced: false` with explanatory `validationErrors` and does **not** click `#next_button` | FR-3, FR-5 |
| AC-5 | On successful fills, clicks `#next_button` exactly once; never clicks `#back_button`; never fills read-only name/phone labels | FR-4 |
| AC-6 | `advanced: true` only when `td.pr_current[title="Выбор даты записи"]` is current after contract-data Далее | FR-5, FR-6 |
| AC-7 | If Далее does not reach appointment-date current, `advanced: false` with explanatory `validationErrors` and no secret/PII dumps | FR-5 |
| AC-8 | No early passport selector reuse for this step; no new request fields; Arrangement still lands on / waits for `contractDataCurrent` as readiness | FR-1, FR-2, FR-6, FR-7 |
| AC-9 | Changes stay in start-form module with helpers in `italy-vms-contract-data.utils.ts`; straight-line after arrangement; lint/typecheck clean; no `*.spec.ts` / `*.test.ts` | FR-8, NFR-4, NFR-6 |
| AC-10 | Verified via local HTTP `POST` to `http://127.0.0.1:8102/api/italy-vms/start-form` against a running start-form service, **or** environment blocker recorded (no spec-file fallback) | NFR-6, FR-8 |

## 13. Open questions / risks

**Open questions that block FRs:** none (decisions 1–9 APPROVED 2026-11-28).

**Open risks (do not block FR acceptance; may spawn a follow-up):**

1. **Semantic DTO reuse (DEC-9).** `issuedBy` / `passportNumber` / `homeAddress` / `issuedOn` already drove foreign-passport controls earlier. RF contract form expects passport-series text and issuing-authority free text; country-label `issuedBy` may fail live validation → `advanced: false` until callers send RF-appropriate text or a later pack splits fields.
2. **Date mask / live widget drift.** Capture has no datepicker trigger; typed keys + Escape is preferred. If live site autoformats differently or rejects typed input, runs fail closed on sticky check until SoT/update.
3. **Post-Далее page may be captcha.** `captcha_12` shows appointment-date as `pr_current` while captcha UI is present. Success SoT is the progress title only; captcha solve is out of scope. If live progress does not flip until captcha completes, runs may fail advance until a later pack owns captcha.
4. **Arrangement docs / `advanced` meaning.** Arrangement `02-spec.md` FR-7 still describes overall `advanced: true` at contract-data current; this pack **supersedes** that overall meaning for the live endpoint. Arrangement’s wait-on-contract-data readiness remains valid as handoff.

## 14. Sensitive paths

| Path | Handling |
| --- | --- |
| Auth / roles | No change; no new auth |
| Migrations / DB | None |
| PII | Passport number, issue date, issued-by text, home address reused for `#info_*` fill; avoid unnecessary PII log dumps; existing passport handling unchanged |
| Event schemas | None |
| Public / HTTP contract | No new request fields; response shape unchanged; semantic meaning of `advanced: true` extends through contract-data to appointment-date current |
| External site selectors | Depend on Italy VMS DOM (`#info_passnum`, `#info_passdate`, `#info_rupasswhere`, `#info_address`, `#next_button`, `contractDataCurrent`, appointment-date `pr_current`); DOM / label drift → operational failure via `advanced: false` |
| Accepted semantic risk | Same `passport` DTO fields as earlier foreign-passport step (DEC-9) — documented, not a blocker |
