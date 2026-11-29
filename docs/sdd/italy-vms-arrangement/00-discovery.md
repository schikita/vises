# Discovery — Italy VMS Arrangement («Оформление») after means

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-arrangement` |
| Date | 2026-11-28 |
| Prior pack | [`docs/sdd/italy-vms-applicant-outcome/`](../italy-vms-applicant-outcome/) (means extension) |
| Confidence | high for DOM/code; medium for post-arrangement page (no fixture after `arrangement_10`) |
| Explorer | sdd-project-explorer |

## Problem

After Applicant Outcome / means completes, automation currently waits for `td.pr_current[title="Данные для договора"]` (`waitForItalyVmsApplicantOutcomeAdvanced`). Captured HTML SoT shows the live flow instead lands on the **applicants list**, then **«Оформление»** (arrangement / contract-person selection) before contract-data becomes current.

## HTML SoT

| Capture | Role | Progress | Key control |
|---------|------|----------|-------------|
| `site_materials/italyvms/applicants_list_9/applicant_list.html` | Post-means applicants list | Stage «Заявители» current; «Данные для договора» **future** | `#mobile_order_top > input` value `Оформить запись ▷`, `go_button('tofinish')` |
| `site_materials/italyvms/arrangement_10/arrangement.html` | Arrangement | Big step 3 («Оформление») current; «Данные для договора» **future** | `#visa_text` select; `#next_button` `go_button('forward')` |
| `site_materials/italyvms/applicators_list_4/layout.html` | Early empty list (passport era) | — | Same CSS path, value `Следующий заявитель ▷`, `go_button('addapp')` — **different semantics** |

### `#visa_text` options (arrangement fixture)

| value | label |
|-------|-------|
| `0` | `--- выберите ---` |
| `2185551` | `Пурпл Доброслов, 1994-03-04` |
| `-1` | `на доверенное лицо` |

Visible applicant option format: `{surnameRu} {givenNameRu}, {YYYY-MM-DD}`.

## Current code (must extend)

- `utils/italy-vms-applicant-outcome.utils.ts` — `waitForItalyVmsApplicantOutcomeAdvanced` polls `contractDataCurrent` (too late relative to list; too early relative to arrangement end).
- `utils/italy-vms-browser.utils.ts` — ends after means with that wait (~L780–791).
- `utils/italy-vms-passport.utils.ts` — `applicantsListButtonReady` requires `Следующий заявитель` + `addapp`; **must not** reuse for `tofinish`.
- Selectors: `applicantsListButton = '#mobile_order_top > input'`; `contractDataCurrent`; `nextButton`.
- Passport DTO already has `surnameRu`, `givenNameRu`, `birthDate.{day,month,year}`.
- Helpers: `readSelectOptions`, `clickNextButton`, phase logging, `toStartFormResult`.

## Reconciliation with means SDD

Means pack locked success = «Данные для договора» **after** means (`02-spec-means.md` FR-2/FR-9). Numbered captures `applicants_list_9` / `arrangement_10` were not in that pack. Product request + fixtures require:

1. Means / outcome branch success → **post-means applicants list** (tofinish button ready), not contract-data.
2. Arrangement owns advance from list → select person → Далее → **then** contract-data current.

## Out of scope

- Multi-applicant loops / selecting proxy (`value="-1"`)
- Automating steps after «Данные для договора» (slot choice, confirm)
- `packages/*`, migrations, events, auth, frontend
- New request body fields (reuse passport Russian names + birthDate)

## Open questions (resolved by product request unless noted)

| # | Question | Resolution for this pack |
|---|----------|--------------------------|
| 1 | Means success marker | Redefine to applicants list / tofinish ready |
| 2 | `#visa_text` match | Russian `surnameRu` + `givenNameRu`; include ISO birth date for uniqueness; exclude `0` / `-1`; fail if 0 or >1 matches |
| 3 | Proxy option | Out of scope — never select `-1` |
| 4 | Arrangement success | `td.pr_current[title="Данные для договора"]` (moved from means end) |
| 5 | New API fields | None |
| 6 | Multi-applicant | Fail clearly if multiple label matches |

## Artifact suggestion

- Pack root: `docs/sdd/italy-vms-arrangement/`
