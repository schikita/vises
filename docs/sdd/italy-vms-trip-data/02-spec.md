# Spec — Italy VMS trip data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Document home | **`docs/sdd/italy-vms-trip-data/`** (authoritative) |
| Spec SoT | this file |
| Status | **APPROVED** |
| Updated | 2026-11-28 |
| Approval | The 2026-11-28 product request is the approval. It locks DEC-001…DEC-011 and says not to invent «Проживание» fill. |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Prior specs | `docs/sdd/italy-vms-passport-data/02-spec.md` and `docs/sdd/italy-vms-trip-dates/02-spec.md` remain historical. This spec replaces the live `advanced` meaning after employer fill. Do not edit those files. |

---

## 1. Goal and scope

### 1.1 Goal

On the existing Italy VMS start-form run, after employer fill on «Дополнительные данные», click `#next_button` once, wait for «Данные о поездке», fill the trip-data step with the nested `tripData` on the request, click `#next_button` once, and stop before filling «Проживание».

### 1.2 In scope

- `apps/italy-workflow` start-form flow only.
- The same Patchright page and the same `POST /api/italy-vms/start-form`.
- A nested `tripData` object on that body so the caller can supply the fields. No second route.
- One employer **Далее**, one trip-data form, one trip-data **Далее**.

### 1.3 Non-goals

| Non-goal | Why |
|----------|-----|
| Filling «Проживание» or later pages | Recognize that the form moved on. Do not fill them |
| A second HTTP route | The product request forbids it |
| Reading trip data from mail.tm, env, or `packages/contracts` | This app does not import those contracts |
| Changing `#s_date` / `#f_date` or `fillItalyVmsTripDate` | Distinct early step; do not reopen the 1900 design |
| `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*` | No existing contract supplies these fields |
| Database, RabbitMQ, auth, billing, Docker | Unchanged |
| Editing historical Italy SDD folders | Leave them as they are |
| New `*.spec.ts` or `*.test.ts` | Prove it with the HTTP call |

---

## 2. Decisions

| ID | Decision |
|----|----------|
| **DEC-001** | Required nested `tripData` on `StartFormRequestDto` (sibling to `passport`). Missing → HTTP 400. Stay in `apps/italy-workflow` only. |
| **DEC-002** | JSON English names: `firstEntryCountry` (string), `visaEntries` (`0`\|`1`\|`2` number), `tripStart`/`tripEnd` (`{day,month,year}` reuse `StartFormPassportDateDto` class), `fingerprintsLastFiveYears` (boolean; `true`→`#fingers2`), `kinshipDegree` (`0`\|`1`\|`2`\|`3`\|`4` number). |
| **DEC-003** | `firstEntryCountry` matches option value exactly OR English label case-insensitively via existing `matchSelectOption` / `activateSelectOption`. Extend `ItalyVmsSelectField` with `'firstEntryCountry' \| 'visaEntries'`. |
| **DEC-004** | `visaEntries`: numbers `0`, `1`, `2` mapped to `#visanum` option values. Match by value. |
| **DEC-005** | Trip dates: format expected as zero-padded `ДД.ММ.ГГГГ`. Read `#apps_date`/`#appf_date`. If already equal, leave. If not, correct by typing digit string `DDMMYYYY` via `typeIntoField` then Escape (mirror early trip-dates typing style). Do NOT call `fillItalyVmsTripDate`. Do NOT reopen 1900 design. If after correction value still wrong, `advanced: false`, do not click next. |
| **DEC-006** | `fingerprintsLastFiveYears` `false`→`#fingers1`, `true`→`#fingers2`. `kinshipDegree` `0`→`#femrel1` … `4`→`#femrel5`. |
| **DEC-007** | After employer fill: `clickNextButton` once, wait for trip-data form (`#nulla` visible OR `td.pr_current[title="Данные о поездке"]`). Then fill. Then `clickNextButton`. `advanced: true` when `#nulla` hidden OR `td.pr_current[title="Проживание"]` visible. Stop — do not fill residence. |
| **DEC-008** | New `italy-vms-trip-data.utils.ts` for fill/wait helpers. Selectors/messages in existing constants files. New `dto/start-form-trip-data.dto.ts` and `types/start-form-trip-data.types.ts`. Reuse `StartFormPassportDateDto` for `tripStart`/`tripEnd` (do not duplicate date DTO class). |
| **DEC-009** | Logs: `phase=employer-next`, `trip-data-start`, `trip-data-next`, `trip-data-end`. No PII (same redaction as passport). |
| **DEC-010** | Timeouts 20s for trip-data form and advance. Poll 250ms. |
| **DEC-011** | No migrations, RabbitMQ, auth, billing, `packages/*`, `apps/api`, `apps/web`. No `*.spec.ts`. |

---

## 3. Field order

Fill in this order. Verify the id against the trip-data fixture before clicking.

| # | JSON | Control | Action |
|---|------|---------|--------|
| 1 | `firstEntryCountry` | `#nulla` | Click the matching option (value or English label) |
| 2 | `visaEntries` | `#visanum` | Match option by value `0` / `1` / `2` |
| 3 | `tripStart` | `#apps_date` | Ensure equal to zero-padded `ДД.ММ.ГГГГ`; type `DDMMYYYY` + Escape only when wrong |
| 4 | `tripEnd` | `#appf_date` | Same as tripStart |
| 5 | `fingerprintsLastFiveYears` | `#fingers1` or `#fingers2` | One click |
| 6 | `kinshipDegree` | `#femrel1`…`#femrel5` | One click |
| 7 | — | `#next_button` | One click, then stop |

`tripStart` and `tripEnd` are `{ "day": number, "month": number, "year": number }`. Day is 1–31, month is 1–12, year is 1900–2100. Example day `7`, month `1`, year `2027` → expected display `07.01.2027`; typed correction digits `07012027`.

`visaEntries`: `2` = multi, `1` = double, `0` = single (fixture option values).

---

## 4. Requirements

| ID | Requirement |
|----|-------------|
| **REQ-001** | `POST /api/italy-vms/start-form` requires `visaCenter`, `visaType`, `applicantCount`, `passport`, and `tripData`. Missing `tripData` or an unknown property is HTTP 400. |
| **REQ-002** | The run still performs mail.tm, step 1, consents, OTP when needed, early trip dates, applicants list, passport, occupation, and employer. Trip-data work starts only after employer fill (DEC-007). |
| **REQ-003** | After employer fill, `#next_button` is clicked once. The trip-data form is waited for (DEC-007, DEC-010). |
| **REQ-004** | The trip-data form is filled in section 3 order from the body. |
| **REQ-005** | Selects use `pressSequentially`-backed helpers and clicks only. Dates use `typeIntoField` + Escape when correction is needed. Radios are clicks. `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, paste, and `insertText` are not used. `fillItalyVmsTripDate` is not called. |
| **REQ-006** | `#next_button` on the trip-data step is clicked once, and only after both date values match. The run then stops (DEC-007). |
| **REQ-007** | HTTP 200 `advanced` follows DEC-007. HTTP 422 follows a select mismatch on `firstEntryCountry` or `visaEntries`. HTTP 500 follows existing launch failures. |
| **REQ-008** | Phase logs, thrown messages, `validationErrors`, and HTTP 500 bodies do not contain the mailbox address, the OTP, the passport number, the user email, the phone, or the names. |

---

## 5. HTTP contract

### 5.1 Request

`POST /api/italy-vms/start-form`

`passport` remains required. The implementer must read the current `StartFormPassportDto` for required fields (including `occupation`; employer fields are optional). The sample below includes a minimal passport shape consistent with the passport pack plus occupation; adjust to whatever the live DTO requires at implementation time.

```json
{
  "visaCenter": "Москва (Толмачевский)",
  "visaType": "Turismo",
  "applicantCount": 1,
  "passport": {
    "citizenship": "THE RUSSIAN FEDERATION",
    "surnameRu": "Иванов",
    "givenNameRu": "Иван",
    "patronymicRu": "Иванович",
    "birthDate": { "day": 10, "month": 10, "year": 1990 },
    "gender": "male",
    "passportNumber": "650000001",
    "surnameEn": "Ivanov",
    "givenNameEn": "Ivan",
    "issuedOn": { "day": 10, "month": 10, "year": 2020 },
    "validUntil": { "day": 10, "month": 10, "year": 2030 },
    "issuedBy": "THE RUSSIAN FEDERATION",
    "homeCity": "Moscow",
    "homeAddress": "Tverskaya 1",
    "email": "applicant@example.com",
    "phone": "79000000000",
    "occupation": "Engineer"
  },
  "tripData": {
    "firstEntryCountry": "ITALY",
    "visaEntries": 2,
    "tripStart": { "day": 7, "month": 1, "year": 2027 },
    "tripEnd": { "day": 26, "month": 1, "year": 2027 },
    "fingerprintsLastFiveYears": false,
    "kinshipDegree": 0
  }
}
```

For a fuller passport section (optional employer fields, etc.), reuse the passport pack sample under `docs/sdd/italy-vms-passport-data/02-spec.md` section 5.1 and add currently required DTO fields from `StartFormPassportDto`.

### 5.2 HTTP 200

The browser finished without a select mismatch and without a launch failure.

`advanced: true` only after trip-data **Далее** moved the form off the trip-data step (DEC-007). Callers that treated `advanced: true` as “employer fill finished” now see `advanced: true` only after the trip-data step. That meaning change is approved by the 2026-11-28 product request.

`advanced: false` when an earlier step never reached trip data, the trip-data form did not appear, a date value did not stick after correction, or `#nulla` is still visible after the click. `mailboxAddress` is still returned when the mailbox was read. The body does not echo `tripData` or `passport`.

### 5.3 HTTP 400

Validation pipe failure: missing `tripData`, missing `passport`, bad date numbers, `visaEntries` outside `0|1|2`, `kinshipDegree` outside `0|1|2|3|4`, or unknown properties.

### 5.4 HTTP 422

`firstEntryCountry` or `visaEntries` mismatch (DEC-003, DEC-004), and the existing center / visa-type / citizenship mismatches. The service log line stays `phase=mismatch status=422` with no option list and no personal fields.

### 5.5 HTTP 500

Existing launch and navigation failures. Trip-data date correction failures that leave a wrong value return HTTP 200 `advanced: false`, not HTTP 500.

---

## 6. Browser interaction contract

Allowed on this step, using the existing surface:

| Action | Call |
|--------|------|
| Read a button or option | `getAttribute`, `textContent`, `inputValue`, `isVisible`, `isChecked`, `count` |
| Choose a select option | `locator.click` on the select and on the option, then the existing ArrowUp/ArrowDown/Enter fallback |
| Enter / correct a trip date | `typeIntoField` with digit string `DDMMYYYY`, then `press('Escape')` |
| Fingerprints and kinship | `locator.click` on `#fingers1`/`#fingers2` or `#femrel1`…`#femrel5` |
| Continue | existing `clickNextButton` |

Forbidden on this step:

- `locator.fill`, `page.fill`
- `selectOption`
- `page.evaluate`, `locator.evaluate`, `page.waitForFunction`
- Paste and `keyboard.insertText`
- Calling `fillItalyVmsTripDate`
- Clicking `#back_button` or Назад
- Filling any control after the trip-data `#next_button` click

---

## 7. Constraints

| ID | Constraint |
|----|------------|
| **CON-001** | One concern per file. The trip-data DTO and the trip-data input type are separate files. Reuse `StartFormPassportDateDto` — do not duplicate the date DTO class. Selectors and messages stay in `start-form-selectors.constants.ts`. Timeouts stay in `start-form-timing.constants.ts`. Fill and wait helpers share `italy-vms-trip-data.utils.ts`. No helper functions in the service, the controller, or a type file. No one-file-per-helper split. |
| **CON-002** | No `enum`. No `function` declarations. Every function has an explicit return type. No `any`, `as any`, `as unknown as`, or `!`. `visaEntries` and `kinshipDegree` are numeric unions, not enums. |
| **CON-003** | No new `*.spec.ts`, `*.test.ts`, `*.spec.tsx`, or `*.test.tsx`. |
| **CON-004** | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or the historical Italy SDD folders. |
| **CON-005** | Nest layout stays `src/modules/start-form/`. No new feature module. Straight-line flow: employer **Далее**, trip-data fill, trip-data **Далее**, then stop. No strategy map and no handler registry. |
| **CON-006** | `lint` stays the package’s existing no-op script. `nest build` is the typecheck. |

---

## 8. Acceptance criteria

| ID | Criterion |
|----|-----------|
| **AC-01** | `GET /api/health` returns 200 `{"ok":true}`. `POST` without `tripData` returns HTTP 400. `POST` with the section 5.1 body is accepted by the pipe. |
| **AC-02** | On the accepted POST, employer fill still runs. Trip-data work starts only after employer fill. `italy-vms-trip-dates.utils.ts` is not rewritten. |
| **AC-03** | After employer fill, `#next_button` is clicked once and the driver waits for `#nulla` or `td.pr_current[title="Данные о поездке"]`. |
| **AC-04** | The trip-data fields are filled in section 3 order. `#apps_date` / `#appf_date` are corrected only when needed via typed digits + Escape. `fillItalyVmsTripDate` is not called. |
| **AC-05** | `#next_button` is clicked once after both date values match. The run does not fill «Проживание». HTTP 200 `advanced` is true only when `#nulla` is hidden or `Проживание` is the current progress cell. |
| **AC-06** | If a trip date remains wrong after correction, the POST returns HTTP 200 `advanced: false` and does not click trip-data **Далее**. |
| **AC-07** | A `firstEntryCountry` or `visaEntries` string/value that matches nothing is HTTP 422, and the message is not the visa-type message. |
| **AC-08** | Lint and `nest build` exit 0. No new test file exists. Logs and the recorded response do not contain the mailbox local-part, the OTP, the passport number, `applicant@example.com`, the phone, or the names. |

AC-03, AC-04, and AC-05 apply when earlier steps reach the trip-data page. If mail.tm blocks the run (as in the passport pack), record that blocker. Do not invent «Проживание» fill to force AC-05.

---

## 9. Verification

Start from the repo root. `.env` in `apps/italy-workflow` already exists. Do not commit it. Do not print secrets.

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Then, on port 8102:

1. `GET /api/health` → 200 `{"ok":true}`.
2. `POST /api/italy-vms/start-form` without `tripData` (but with required `passport`) → HTTP 400.
3. `POST /api/italy-vms/start-form` with the section 5.1 body.

Record the status code and the response body. In the notes, keep `advanced`, `validationErrors`, `finalUrl`, `pageTitle`, and the mailbox domain only. Omit the mailbox local-part, the OTP, the passport number, the user email, the phone, and the names. If the service, Chrome, Italy VMS, or mail.tm cannot be reached, record that blocker. Do not add a test file.
