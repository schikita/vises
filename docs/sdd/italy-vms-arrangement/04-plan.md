# Plan — italy-vms-arrangement

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-arrangement` |
| Status | **DONE**. Architecture OKAY, code OKAY. Live arrangement env-blocked (mail.tm before step). |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED**) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer + discovery named start-form module files, HTML SoT (`applicants_list_9`, `arrangement_10`), means handoff conflict, passport button dual-use, and passport match fields. Unresolved product unknowns: none that block FRs.

## 1. Goal and acceptance

After means + Далее, wait for post-means applicants list (tofinish), click once into Arrangement, select our applicant in `#visa_text`, click Далее, and set `advanced: true` only when «Данные для договора» is current. Redefine means-end wait away from `contractDataCurrent`.

Measurable: AC-1…AC-8 in `02-spec.md`. Live `POST` when environment allows. No new request fields. No `*.spec.ts`.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Selectors, timing/messages, arrangement utils, means-end handoff, browser orchestration |
| `apps/api` / `apps/web` / `packages/*` | No |

No migration. No RabbitMQ. No new env var. No new route. No DTO schema change.

## 3. File map

Extend (prefer; do not add a new Nest module):

- `constants/start-form-selectors.constants.ts` — tofinish label/action, `#visa_text`, arrangement messages; keep shared `applicantsListButton` / `contractDataCurrent`
- `constants/start-form-timing.constants.ts` — list / arrangement / advance timeouts (reuse 20s class)
- `utils/italy-vms-applicant-outcome.utils.ts` — change final means wait from `contractDataCurrent` to post-means list / tofinish readiness (or rename helper accordingly)
- `utils/italy-vms-arrangement.utils.ts` — **new** wait tofinish → open → wait `#visa_text` → match/select → wait contract-data (related helpers share this one utils file)
- `utils/italy-vms-browser.utils.ts` — after means handoff, straight-line arrangement phases; return `advanced` from arrangement end
- Optionally tiny pure match helper types only if needed in `types/` — prefer keeping match locals in arrangement utils; no new public API types unless `ItalyVmsSelectField` must gain a field for reuse of `matchSelectOption` (prefer dedicated arrangement matcher to exclude `0`/`-1` and match full label)

Do **not** reuse passport `applicantsListButtonReady` / `openItalyVmsNextApplicant`. Do not add a barrel `index.ts`. Do not change passport fill, trip, residence, or means checkbox semantics beyond the means-end wait target.

## 4. DAG

```
IVAR-TASK-001 Arrangement after means (list → visa_text → contract-data)
```

No parallel work. Owner: `apps/italy-workflow` `src/modules/start-form`.

Why one task: means handoff + arrangement driver are one endpoint behavior; splitting would leave a broken intermediate `advanced` contract.

## 5. Backend notes

### Means handoff

- Replace `waitForItalyVmsApplicantOutcomeAdvanced` contract-data poll with wait for tofinish-ready list (or add `waitForItalyVmsPostMeansApplicantsList` and call that after means next).
- On failure: early return `advanced: false` + list message (do not proceed to arrangement).
- On success: continue into arrangement (do not return yet).

### Arrangement utils (straight-line)

1. `waitForItalyVmsArrangeOrderButton` / `openItalyVmsArrangeOrder` — dedicated ready-check: value includes `Оформить запись`, onclick includes `tofinish`; click once via `applicantsListButton`.
2. `waitForItalyVmsArrangementForm` — `#visa_text` ready.
3. `selectItalyVmsArrangementPerson` — `readSelectOptions`; filter out values `0` and `-1`; match prefer full `{surnameRu} {givenNameRu}, {YYYY-MM-DD}` (zero-pad birthDate); fallback exact name-prefix label start if needed only if still exactly one; fail on 0 or >1; activate via existing activate/select pattern (no `selectOption` / `evaluate` if siblings forbid them — match passport/input style).
4. `waitForItalyVmsArrangementAdvanced` — poll `contractDataCurrent`.

### Browser orchestration (after means branch next)

1. Wait post-means list / tofinish ready; if not → return failure.
2. Log `phase=arrangement-list-ready` → click tofinish → `phase=arrangement-open`.
3. Wait `#visa_text`; if not → return failure.
4. Select person from `input.passport`; if mismatch → return failure (message, no PII dump).
5. `clickNextButton` → wait contract-data → `phase=arrangement-end`.
6. `toStartFormResult(..., advanced, messages)`.

### Selectors / constants to add

- `ITALY_VMS_ARRANGE_ORDER_LABEL = 'Оформить запись'`
- `ITALY_VMS_ARRANGE_ORDER_ACTION = 'tofinish'`
- `arrangementPersonSelect: '#visa_text'`
- Placeholder / proxy values `0` / `-1` as constants
- Messages: list not ready, arrangement form not ready, person not found / multiple matches, step did not advance

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| Live Russian label drift | Fail closed; documented |
| No post-arrangement HTML | Progress title SoT; fail closed |
| Wrong reuse of passport list ready-check | Dedicated tofinish check required in task AC |
| Means pack docs still say contract-data after means | Note in README / follow-up; code follows Arrangement spec |
| mail.tm / Chrome / earlier step blockers | Record env blocker; still run lint/build + health |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Reuse existing listener on `8102` if healthy.

| Call | Expect |
|------|--------|
| `GET /api/health` | 200 |
| `POST /api/italy-vms/start-form` full valid body through arrangement | Prefer `advanced: true` when live site allows; else record env blocker / `advanced: false` with step message |

Do not create `*.spec.ts`. Redact PII in recorded bodies.

## 9. Decisions needed from human

None for implementation. Open risks above are non-blocking.

## 10. Discovery reference

[`00-discovery.md`](./00-discovery.md)
