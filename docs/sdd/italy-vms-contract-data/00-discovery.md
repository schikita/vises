# Discovery — Italy VMS Contract data («Данные для договора») after Arrangement

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-contract-data` |
| Date | 2026-11-28 |
| Prior pack | [`docs/sdd/italy-vms-arrangement/`](../italy-vms-arrangement/) |
| Confidence | high for DOM (dedicated HTML SoT); high for prior handoff; medium for live date-mask behavior |
| Explorer | sdd-project-explorer |

## Problem

Arrangement ends by waiting for `td.pr_current[title="Данные для договора"]` (`contractDataCurrent`) and returning `advanced: true`. The next automation gap is filling the **contract-data** form («Данные для договора») and advancing to **«Выбор даты записи»**. This pack owns fill + Далее + the new overall `advanced` marker; Arrangement’s end wait on contract-data readiness stays as the handoff.

## HTML SoT

| Capture | Role | Progress | Key controls |
|---------|------|----------|--------------|
| `site_materials/italyvms/passport_data_11/passport_data.html` | Contract-data form (folder name is historical; page is «Данные для договора») | Big step 3 past; `td.pr_current[title="Данные для договора"]`; «Выбор даты записи» future | Editable `#info_*`; read-only name/phone labels; `#next_button` = `go_button('forward')` |
| `site_materials/italyvms/captcha_12/captcha.html` | Post–contract-data advance evidence | «Данные для договора» = `pr_past`; `td.pr_current[title="Выбор даты записи"]` | Captcha UI present — **out of scope** for this pack; used only as progress SoT for `advanced` |

### Editable fields (fill)

| Selector | Label | Notes |
|----------|-------|-------|
| `#info_passnum` | № паспорта | Text input |
| `#info_passdate` | Дата выдачи | Text; placeholder `__.__.____`; maxlength 10; format ДД.ММ.ГГГГ; **no** `ui-datepicker-trigger` sibling in capture |
| `#info_rupasswhere` | Кем выдан | **Text** input (not a country `<select>`) |
| `#info_address` | Адрес регистрации | Text input |

### Read-only (do not fill)

| Selector | Label |
|----------|-------|
| `#info_rulname` | Фамилия |
| `#info_rufname` | Имя |
| `#info_rumname` | Отчество |
| `#info_phone` | Телефон |

### Navigation

- `#next_button` — `go_button('forward')` — click once after successful fill / date sticky check.
- `#back_button` — **do not click**.

## Contrast with passport-data pack

| Concern | `italy-vms-passport-data` | This pack (`italy-vms-contract-data`) |
|---------|---------------------------|----------------------------------------|
| Step | Early applicant passport form | RF contract-data after Arrangement |
| Number | `#rupassnum` | `#info_passnum` |
| Issue date | `#passdate` (datepicker clicks in that pack) | `#info_passdate` (typed `DDMMYYYY` + Escape) |
| Issued by | `#passwhere` (country select) | `#info_rupasswhere` (plain text) |
| Address | `#fulladdress` | `#info_address` |

Reuse of the same `body.passport` fields (`passportNumber`, `issuedOn`, `issuedBy`, `homeAddress`) for this later form is an **accepted product risk** (semantic overlap with foreign-passport fill earlier in the run).

## Current code (must extend)

- Arrangement: `utils/italy-vms-arrangement.utils.ts` waits on `ITALY_VMS_SELECTORS.contractDataCurrent` and treats that as arrangement success / overall `advanced` today.
- Selectors: `contractDataCurrent: 'td.pr_current[title="Данные для договора"]'` in `start-form-selectors.constants.ts`. Passport-era `#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress` already exist — **must not** be reused for this step.
- Browser orchestration: `utils/italy-vms-browser.utils.ts` — extend straight-line after arrangement success.
- Helpers to reuse: `typeIntoField`, next-button helper style, phase logging, `toStartFormResult`, trip-data / residence date typing pattern (`DDMMYYYY` keys + `Escape`, then `inputValue` check for zero-padded `ДД.ММ.ГГГГ`).
- DTO: existing `passport.passportNumber`, `passport.issuedOn`, `passport.issuedBy`, `passport.homeAddress` — no new request fields.

## Reconciliation with Arrangement SDD

Arrangement pack locked success = «Данные для договора» **current** after arrangement Далее (FR-7 / AC-5). This pack:

1. Keeps Arrangement’s wait on `contractDataCurrent` as **readiness / handoff** (do not change that wait’s meaning for Arrangement).
2. Owns fill of `#info_*`, sticky date verify, one Далее, and overall HTTP `advanced: true` only when «Выбор даты записи» is `pr_current` (e.g. selector name `appointmentDateCurrent`).
3. Does **not** fill appointment-date or captcha forms.

## Out of scope (discovery)

- Appointment-date / slot selection / captcha (`captcha_12` and beyond)
- Multi-applicant loops
- Filling read-only name/phone labels; clicking `#back_button`
- New public API / DTO fields; `packages/*`; migrations; events; auth; frontend
- Confusing this step with `italy-vms-passport-data` selectors

## Open questions (resolved by product request)

| # | Question | Resolution for this pack |
|---|----------|--------------------------|
| 1 | Feature id / docs home | `italy-vms-contract-data`; `docs/sdd/italy-vms-contract-data/` |
| 2 | Request fields | Reuse existing `passport` fields; no new public API |
| 3 | Arrangement handoff | Keep wait on `contractDataCurrent`; this pack owns fill + next + new overall advanced |
| 4 | Overall `advanced` | Only when `td.pr_current[title="Выбор даты записи"]` after contract-data Далее; fail closed otherwise |
| 5 | Date fill | Prefer type `DDMMYYYY` + Escape (trip-data/residence); verify sticky `ДД.ММ.ГГГГ`; if not sticky → `advanced: false`, no Далее |
| 6 | Fill order | passnum → passdate → rupasswhere → address → next once |
| 7 | Read-only / back | Do not fill name/phone labels; do not click back |
| 8 | Module / helpers | Stay in `apps/italy-workflow` start-form; new helpers in one `italy-vms-contract-data.utils.ts`; straight-line; no registries; no `*.spec.ts`; verify via local POST |
| 9 | Semantic reuse risk | Accepted — same DTO fields as earlier foreign-passport step; document, do not block |

## Artifact suggestion

- Pack root: `docs/sdd/italy-vms-contract-data/`
