# IVTD-TASK-001 — Fill Italy trip data and click Далее

| Field | Value |
|-------|-------|
| id | `IVTD-TASK-001` |
| title | Fill Italy trip data and click Далее |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none |
| status | implemented, verification blocked (architecture OKAY, code OKAY) |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical docs under `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, `docs/sdd/italy-vms-trip-dates/`, and `docs/sdd/italy-vms-passport-data/`. |

## acceptance_criteria

Spec REQ-001…REQ-008 and AC-01…AC-08. Spec: `docs/sdd/italy-vms-trip-data/02-spec.md`. Plan: `docs/sdd/italy-vms-trip-data/04-plan.md`.

- Add required nested `tripData` on the existing request DTO (sibling to `passport`). Missing `tripData` is HTTP 400. Do not add a route.
- Keep mail.tm, step 1, consents, OTP, `fillItalyVmsTripDate`, passport, occupation, and employer unchanged. Continue only after employer fill.
- After employer: click `#next_button` once, wait for trip-data form (`#nulla` visible OR `td.pr_current[title="Данные о поездке"]`), fill, click `#next_button` once, stop.
- Fill the trip-data fixture in spec section 3 order. Selects via `readSelectOptions` / `matchSelectOption` / `activateSelectOption`. Dates: ensure `#apps_date` / `#appf_date` equal zero-padded `ДД.ММ.ГГГГ`; if wrong, type `DDMMYYYY` via `typeIntoField` then Escape. Radios via click. Do not call `fillItalyVmsTripDate`.
- `advanced: true` only when `#nulla` is hidden or `td.pr_current[title="Проживание"]` is visible. Do not fill residence.
- Extend `ItalyVmsSelectField` with `'firstEntryCountry' | 'visaEntries'` and `isItalyVmsOptionMismatch`. A new mismatch is HTTP 422 with its own message.
- New files: `dto/start-form-trip-data.dto.ts`, `types/start-form-trip-data.types.ts`, `utils/italy-vms-trip-data.utils.ts`. Reuse `StartFormPassportDateDto` for `tripStart`/`tripEnd`. Selectors/messages and timeouts go in the existing constants files. Service maps `tripData` field-by-field.
- Logs, `validationErrors`, and HTTP 500 messages do not contain the mailbox, the OTP, the passport number, the user email, the phone, or the names.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

The package `lint` script is `node -e "process.exit(0)"` (no ESLint config in this app). `build` is `nest build` and is the typecheck. Convention compliance is still mandatory under `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, `.cursor/rules/nestjs-structure.mdc`, `.cursor/rules/simple-readable-flow.mdc`, and `.cursor/rules/local-api-verification.mdc`.

`.env` already exists. Do not commit it. Do not print secrets. Do not log the mailbox, the OTP, the passport number, the user email, the phone, or the names.

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

From PowerShell, after the process listens on port 8102:

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-missing-trip-data.json"
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body.json"
```

`body-missing-trip-data.json` is a body that includes `visaCenter`, `visaType`, `applicantCount`, and a valid `passport`, but omits `tripData`, saved as UTF-8. Expect HTTP 400.

`body.json` is the spec section 5.1 body (passport still required — read current `StartFormPassportDto` for required fields including `occupation`; include `tripData` as in the spec), UTF-8. Do not commit those files if they exist only for the call.

Record the status code and the response body. Keep `advanced`, `validationErrors`, `finalUrl`, `pageTitle`, and the mailbox domain only. Omit the mailbox local-part, the OTP, the passport number, `applicant@example.com`, the phone, and the names. Live verification may be blocked by mail.tm the same way the passport pack was; if so, record that blocker and do not change the 1900 design or invent «Проживание» fill. Do not add a spec or test file.

## Rules the implementer must follow

- Trip-data DTO and trip-data input type are two files. Reuse `StartFormPassportDateDto` — do not create a second date DTO class. Constants stay in the existing constants files. Fill and wait helpers share `italy-vms-trip-data.utils.ts`. No helper functions in the service or in a type file. No one-file-per-helper split. No `index.ts` barrel that declares symbols.
- No `enum`, no `function` keyword, explicit return types, no `any`, no `as any`, no `as unknown as`, no `!`.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Do not add `fill`, `selectOption`, or `evaluate` to the hand-written page type.
- Allowed driving calls: `locator.click`, `pressSequentially` through `typeIntoField`, `press` for Escape after date typing and inside the existing single-select keyboard fallback, `inputValue`, `textContent`, `getAttribute`, `isChecked`, `isVisible`, `count`, `nth`, `focus`.
- Forbidden: `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, `insertText`, paste, calling `fillItalyVmsTripDate`, editing `italy-vms-trip-dates.utils.ts`.

## Sequence the driver must implement

1. Leave launch, mail.tm, center, visa type, applicant count, email typing, consent checkboxes, OTP, `fillItalyVmsTripDate`, applicants list, passport, occupation, and employer as they are.
2. After `fillItalyVmsEmployer`, log `phase=employer-next`, click `#next_button` once via `clickNextButton`.
3. Wait up to 20 s (poll 250 ms) until `#nulla` is visible or `td.pr_current[title="Данные о поездке"]` is visible. If neither appears, return `advanced: false` with a validation error that does not include personal data.
4. Log `phase=trip-data-start`. Fill in spec order:
   - `#nulla` from `firstEntryCountry` (value or English label).
   - `#visanum` from `visaEntries` matched by option value `0`/`1`/`2`.
   - `#apps_date` / `#appf_date`: read; if already equal to zero-padded `ДД.ММ.ГГГГ`, leave; else type digit string `DDMMYYYY` then Escape.
   - `#fingers1` when `fingerprintsLastFiveYears` is false; `#fingers2` when true.
   - `#femrel1`…`#femrel5` from `kinshipDegree` `0`…`4`.
5. If either date `inputValue` is still not the expected zero-padded string, return `advanced: false` and do not click `#next_button`. Put only date-field lines in `validationErrors` (no PII).
6. Log `phase=trip-data-next`, click `#next_button` once, wait 20 s. `advanced` is true when `#nulla` is not visible or `td.pr_current[title="Проживание"]` is visible. Log `phase=trip-data-end`. Do not type into later pages.

Phase logs are allowed: `employer-next`, `trip-data-start`, `trip-data-next`, `trip-data-end`. Do not interpolate the mailbox address, the OTP, the passport number, the user email, the phone, or the names into them or into thrown `Error` messages.

## Out of scope

Do not edit `italy-vms-trip-dates.utils.ts`. Do not fill «Проживание» or any later Italy page. Do not commit, push, or open a PR.

## Verification notes (2026-11-28)

| command / call | result |
|----------------|--------|
| lint | exit 0 |
| nest build | exit 0 |
| `GET /api/health` | 200 `{"ok":true}` |
| `POST` without `tripData` | 400 `tripData should not be null or undefined` |
| `POST` §5.1 body | 500 `Mailbox address was not ready` — mail.tm env blocker; body accepted by ValidationPipe; trip-data UI not reached |

No `*.spec.ts` / `*.test.ts` created.
