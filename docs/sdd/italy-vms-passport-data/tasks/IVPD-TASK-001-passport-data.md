# IVPD-TASK-001 — Fill Italy passport data and click Далее

| Field | Value |
|-------|-------|
| id | `IVPD-TASK-001` |
| title | Fill Italy passport data and click Далее |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none |
| status | implemented, verification blocked |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or historical docs under `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, and `docs/sdd/italy-vms-trip-dates/`. |

## acceptance_criteria

Spec REQ-001…REQ-008 and AC-01…AC-08. Spec: `docs/sdd/italy-vms-passport-data/02-spec.md`. Plan: `docs/sdd/italy-vms-passport-data/04-plan.md`.

- Add required nested `passport` on the existing request DTO. Missing `passport` is HTTP 400. Do not add a route.
- Keep mail.tm, step 1, consents, OTP, and `fillItalyVmsTripDate` unchanged. Continue only when `waitForItalyVmsTripDatesAdvanced` is true.
- Click `#mobile_order_top > input` once only when `value` contains `Следующий заявитель` and `onclick` contains `addapp`. Never click Назад.
- Fill the passport fixture in spec section 3 order. Text via `typeIntoField`. Single selects via `readSelectOptions` / `matchSelectOption` / `activateSelectOption`. Other citizenship via the `.ms-parent` checkbox click, and only when the string is non-blank. Dates via datepicker clicks. `#appemail` is the body email.
- Click `#next_button` once after the three date `inputValue` results match `ДД.ММ.ГГГГ`. Then stop. `advanced: true` only when `#rulname` is hidden or `td.pr_current[title="Дополнительные данные"]` is visible.
- Cyrillic ids use `\u0441`. Extend `ItalyVmsSelectField` and `isItalyVmsOptionMismatch`. A new mismatch is HTTP 422 with its own message.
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
curl.exe -s -D - --max-time 30 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-missing-passport.json"
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body.json"
```

`body-missing-passport.json` is `{"visaCenter":"Москва (Толмачевский)","visaType":"Turismo","applicantCount":1}` saved as UTF-8. Expect HTTP 400.

`body.json` is the spec section 5.1 body, UTF-8. Do not commit those files if they exist only for the call.

Record the status code and the response body. Keep `advanced`, `validationErrors`, `finalUrl`, `pageTitle`, and the mailbox domain only. Omit the mailbox local-part, the OTP, the passport number, `applicant@example.com`, the phone, and the names. If the trip-date step does not leave `#s_date` / `#f_date`, record that blocker and do not change the 1900 design. If the passport datepicker does not open, record the HTTP 500 message and do not type the date. Do not add a spec or test file.

## Rules the implementer must follow

- Date DTO, passport DTO, and passport input type are three files. Constants stay in the existing constants files. Fill, date clicks, and the other-citizenship click share `italy-vms-passport.utils.ts`. No helper functions in the service or in a type file. No one-file-per-helper split. No `index.ts` barrel that declares symbols.
- No `enum`, no `function` keyword, explicit return types, no `any`, no `as any`, no `as unknown as`, no `!`.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Do not add `fill`, `selectOption`, or `evaluate` to the hand-written page type.
- Allowed driving calls: `locator.click`, `pressSequentially` through `typeIntoField`, `press` only inside the existing single-select keyboard fallback, `inputValue`, `textContent`, `getAttribute`, `isChecked`, `isVisible`, `count`, `nth`, `focus`.
- Forbidden: `fill`, `selectOption`, `evaluate`, `page.evaluate`, `waitForFunction`, `insertText`, paste, and typing a passport date.

## Sequence the driver must implement

1. Leave launch, mail.tm, center, visa type, applicant count, email typing, consent checkboxes, OTP, and `fillItalyVmsTripDate` as they are.
2. If `waitForItalyVmsTripDatesAdvanced` is false, return `advanced: false` and do not click the applicants-list button.
3. Wait up to 20 s until `#mobile_order_top > input` has a value containing `Следующий заявитель` and an onclick containing `addapp`. Click it once. If that button never appears, return `advanced: false` with a validation error that does not include personal data.
4. Wait up to 20 s until `#rulname` is visible. If it does not appear, return `advanced: false`.
5. Fill in spec order. Blank `patronymicRu` clicks `#no_rumname` and skips `#rumname`. Omitted `otherCitizenship` does not open the widget. `childInParentPassport` clicks `#ischild` only when true. Phone: strip one leading `+`.
6. For each of `#birthdate`, `#passdate`, and `#passtill`: click the input; click `img.ui-datepicker-trigger` only if the popup is still closed and the trigger is visible; click the year option (after one `.ui-datepicker-title` click if the year select is hidden); click month value `month - 1`; click the day cell. Do not loop previous/next. If a control is missing, throw `Passport datepicker` with the field id. Do not type.
7. If any date `inputValue` is not the zero-padded `ДД.ММ.ГГГГ`, return `advanced: false` and do not click `#next_button`. Put only `birthdate=`, `passdate=`, and `passtill=` lines in `validationErrors`.
8. Log `phase=passport-next`, click `#next_button` once, wait 20 s. `advanced` is true when `#rulname` is not visible or `td.pr_current[title="Дополнительные данные"]` is visible. Do not type into later pages.

Phase logs are allowed. Do not interpolate the mailbox address, the OTP, the passport number, the user email, the phone, or the names into them or into thrown `Error` messages.

## Verification note

2026-11-27. Lint exit 0. Build exit 0. `GET /api/health` HTTP 200 `{"ok":true}`. Missing `passport` is HTTP 400 with message `passport should not be null or undefined`.

Spec section 5.1 POST, two calls: both HTTP 500, message `Mailbox address was not ready`. No `advanced`, `validationErrors`, `finalUrl`, `pageTitle`, or mailbox domain. The run stopped at `phase=mail-open`. Trip dates and the passport form did not run. The 1900 datepicker design was left unchanged. Passport dates were not typed.

## Out of scope

Do not edit `italy-vms-trip-dates.utils.ts`. Do not fill `Дополнительные данные` or any later Italy page. Do not commit, push, or open a PR.
