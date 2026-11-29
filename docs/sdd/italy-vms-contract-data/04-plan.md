# Plan — italy-vms-contract-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-contract-data` |
| Status | **DONE**. Architecture OKAY, code OKAY. Live contract-data env-blocked (mail.tm before step). |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED**) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer + discovery named start-form module files, HTML SoT (`passport_data_11`, next progress on `captcha_12`), Arrangement handoff on `contractDataCurrent`, DTO reuse map, and date-fill pattern (trip-data/residence). Unresolved product unknowns: none that block FRs (DEC-1…9 APPROVED).

Human accepted planning under: reuse of foreign-passport DTO values for RF-contract `#info_*` fields (DEC-9); progress-title SoT for «Выбор даты записи» without filling that page.

## 1. Goal and acceptance

After Arrangement lands on «Данные для договора», wait for the contract-data form, fill four `#info_*` fields from existing `passport`, verify issue date stuck as `ДД.ММ.ГГГГ`, click Далее once, and set overall `advanced: true` only when «Выбор даты записи» is current. Arrangement keeps waiting on `contractDataCurrent` as readiness; this pack owns fill + next + redefined overall `advanced`.

Measurable: AC-1…AC-10 in `02-spec.md`. Live `POST` when environment allows. No new request fields. No `*.spec.ts`.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Selectors, timing/messages, contract-data utils, browser orchestration after arrangement |
| `apps/api` / `apps/web` / `packages/*` | No |

No migration. No RabbitMQ. No new env var. No new route. No DTO schema change.

## 3. File map

Extend (prefer; do not add a new Nest module):

- `constants/start-form-selectors.constants.ts` — add `#info_passnum`, `#info_passdate`, `#info_rupasswhere`, `#info_address`, `appointmentDateCurrent` (`td.pr_current[title="Выбор даты записи"]`); contract-data form/step messages. Keep existing early passport selectors (`#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress`) and `contractDataCurrent` unchanged.
- `constants/start-form-timing.constants.ts` — contract-data form + advance timeouts (20s class, same as arrangement / trip-data).
- `utils/italy-vms-contract-data.utils.ts` — **new**; related wait / date-format / fill / advanced helpers share this one utils file.
- `utils/italy-vms-browser.utils.ts` — after arrangement end (contract-data ready), straight-line contract-data phases; return overall `advanced` from appointment-date marker.
- `utils/italy-vms-arrangement.utils.ts` — **no change** to end wait on `contractDataCurrent` (handoff readiness stays).

Do **not** reuse early passport field selectors for this step. Do not click `#back_button`. Do not fill read-only `#info_rufname` etc. Do not add a barrel `index.ts`. Do not invent registries/factories. Prefer calling `typeIntoField`, `clickNextButton`, `readFieldValue`, and trip-data-style date key typing directly.

Reuse discovery reference: [`00-discovery.md`](./00-discovery.md).

## 4. DAG

```
IVCD-TASK-001 Contract data after arrangement (fill #info_* → appointment-date current)
```

No parallel work. Owner: `apps/italy-workflow` `src/modules/start-form`.

Why one task: arrangement handoff + contract-data fill are one endpoint behavior; splitting would leave overall `advanced` meaning ambiguous mid-run.

## 5. Backend notes

### Arrangement handoff (unchanged)

- Keep `waitForItalyVmsArrangementAdvanced` polling `contractDataCurrent`.
- On arrangement failure: early return as today (`advanced: false` + arrangement message).
- On arrangement success: **continue** into contract-data (do not return yet with `advanced: true`).

### Contract-data utils (straight-line helpers)

1. `waitForItalyVmsContractDataForm` — ready when `contractDataCurrent` and/or `#info_passnum` visible (mirror trip-data form ready style).
2. Date helpers — `formatItalyVmsContractDataDate` / `formatItalyVmsContractDataDateKeys` (zero-pad day/month → `ДД.ММ.ГГГГ` / `DDMMYYYY`); fill `#info_passdate` via `typeIntoField` + Escape; verify `inputValue`.
3. `fillItalyVmsContractData` — order: passnum → passdate (sticky check) → rupasswhere → address; return error string if date not sticky (no next click by caller).
4. `waitForItalyVmsContractDataAdvanced` — poll `appointmentDateCurrent`.

### Browser orchestration (after arrangement success)

1. After arrangement wait succeeds: log `phase=contract-data-ready-wait` → wait form; if not → return failure.
2. Log `phase=contract-data-fill` → fill four fields; if date sticky fails → return `advanced: false` + date message (**no** Далее).
3. Log `phase=contract-data-next` → `clickNextButton` once.
4. Wait appointment-date current → `phase=contract-data-end`.
5. `toStartFormResult(..., advanced, messages)` with overall `advanced` from appointment-date wait.

### Selectors / constants to add

- `contractPassportNumber: '#info_passnum'` (or similarly clear names that do **not** collide with early `passportNumber: '#rupassnum'`)
- `contractIssuedOn: '#info_passdate'`
- `contractIssuedBy: '#info_rupasswhere'`
- `contractHomeAddress: '#info_address'`
- `appointmentDateCurrent: 'td.pr_current[title="Выбор даты записи"]'`
- Timing: `ITALY_VMS_CONTRACT_DATA_FORM_TIMEOUT_MS`, `ITALY_VMS_CONTRACT_DATA_ADVANCE_TIMEOUT_MS` (20_000)
- Messages: form not ready, date did not stick, step did not advance

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| Confusing `#info_*` with early `#rupass*` | Distinct selector keys; AC-8 |
| `issuedBy` country string vs RF org text | DEC-9 accepted; fail closed on advance |
| Date mask / live widget drift | Sticky check; no Далее if fail |
| Captcha page after Далее without progress flip | Progress title SoT; fail closed; captcha OOS |
| Arrangement docs still say overall advanced at contract-data | This pack supersedes overall meaning; arrangement wait stays |
| mail.tm / Chrome / earlier step blockers | Record env blocker; still run lint/build + health |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

Local API (port 8102):

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-full-contract-data.json"
```

Record status/body (redact PII) or environment blocker. No `*.spec.ts`.

## 9. Decisions needed from human

None for implementation. DEC-1…9 already APPROVED by product request.

## 10. Sensitive paths

No auth, migrations, events, or `packages/*`. Public response shape unchanged; meaning of `advanced: true` extends through contract-data to appointment-date current. PII in fills — no log dumps of passport number / address.
