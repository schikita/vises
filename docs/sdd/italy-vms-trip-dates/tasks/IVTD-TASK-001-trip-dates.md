# IVTD-TASK-001 — Fill Italy trip dates and click Далее

| Field | Value |
|-------|-------|
| id | `IVTD-TASK-001` |
| title | Fill Italy trip dates and click Далее |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none |
| status | planned |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, `apps/italy-workflow/.env`, or `docs/sdd/italy-vms-start-form/`. Do not rewrite `docs/sdd/italy-vms-email-otp/` beyond the existing one-line pointer. |

## acceptance_criteria

Spec REQ-001…REQ-008 and AC-01…AC-06.

- Request body stays `visaCenter`, `visaType`, `applicantCount`. No date is read from the body.
- Keep mail.tm, step 1, and the three consent gates. If `#check_email_code` is visible, type the OTP and click `#next_button`, then wait for `#s_date` and `#f_date`. If the date fields are already visible and the email-code field is not, fill the dates and do not fail for the skipped email step.
- Click `#s_date + img.ui-datepicker-trigger` and `#f_date + img.ui-datepicker-trigger`. If a year select lists `1900`, click it. If it does not exist, click `a.ui-datepicker-prev` until `.ui-datepicker-title` is December 1900 (the live popup opened on `November 2026`). Then click day `31`. Do not `fill`, `selectOption`, `evaluate`, paste, or type the date.
- Both `inputValue` results are exactly `31.12.1900` before one `#next_button` click. If a value is different, do not click `#next_button`; HTTP 200 `advanced: false` includes the actual field values.
- If previous/next stops before December 1900, or a visible year select has no `1900` option, HTTP 500 message starts with `Trip datepicker cannot select 1900` and includes the opening title, the stopped title, the step count, and the controls. Do not add a typed fallback.
- `advanced: true` only when both date fields are hidden or `#app_list` / `#applist` is visible. Do not fill the applicants list. Do not click `#back_button`.
- Logs and errors do not include the mailbox address or the OTP.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

The package `lint` script is `node -e "process.exit(0)"` (no ESLint config in this app). `build` is `nest build` and is the typecheck. Convention compliance is still mandatory under `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, `.cursor/rules/nestjs-structure.mdc`, `.cursor/rules/simple-readable-flow.mdc`, and `.cursor/rules/local-api-verification.mdc`.

`.env` already exists. Do not commit it. Do not print secrets.

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

From PowerShell, after the process listens on port 8102:

```powershell
curl.exe -s -D - --max-time 30 http://127.0.0.1:8102/api/health
curl.exe -s -D - --max-time 900 -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body.json"
```

`body.json` is `{"visaCenter":"Москва (Толмачевский)","visaType":"Turismo","applicantCount":1}` saved as UTF-8. Do not commit that file if it is only for the call. Do not send an email field.

Record the status code, whether both fields showed `31.12.1900` before the click, whether `#next_button` was clicked, and the body (`advanced`, `validationErrors`, mailbox domain only). Omit the mailbox local-part and the OTP. If year 1900 cannot be clicked, record the year range and the controls, and stop. Do not add a spec or test file.

## Rules the implementer must follow

- Types stay in the existing `*.types.ts`. Constants stay in the existing `*.constants.ts` files. Date click helpers share `italy-vms-trip-dates.utils.ts`. No helper functions in the service or in a type file. No one-file-per-helper split. No `index.ts` barrel that declares symbols.
- No `enum`, no `function` keyword, explicit return types, no `any`, no `as any`, no `as unknown as`, no `!`.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. Do not add `fill`, `selectOption`, or `evaluate` to the hand-written page type.
- Allowed driving calls: `locator.click`, `inputValue`, `textContent`, `getAttribute`, `count`, `nth`, `isVisible`, and the existing waits. `waitForTimeout` between polls is already used by those waits.
- Forbidden for the date: `fill`, `selectOption`, `evaluate`, `waitForFunction`, `pressSequentially`, `insertText`, paste.

## Sequence the driver must implement

1. Leave launch, mail.tm, center, visa type, applicant count, email typing, consent checkboxes, and the first `#next_button` as they are.
2. Watch `#check_email_code`, `#prepay_valid`, `#process_accept`, `#center_accept`, and `#s_date`, in that order. Consent clicks stay capped at three.
3. On `#check_email_code`, run the existing OTP path, then wait up to 20 s for `#s_date` and `#f_date`. If the email field remains, return `advanced: false`.
4. On `#s_date` without the email field, skip the inbox and fill dates.
5. For each of `#s_date` and `#f_date`: click the adjacent trigger. If `select.ui-datepicker-year` is visible, click 1900 or throw. If it is not, click `a.ui-datepicker-prev` until the title is December 1900, or throw `Trip datepicker cannot select 1900` with the opening title, the stopped title, and the step count when previous is disabled, the title sticks, or 2400 steps pass. Then click day 31 and read `inputValue`. Do not pause between month clicks.
6. If both values are `31.12.1900`, click `#next_button` once. Otherwise return `advanced: false` without that click.
7. `advanced` is true when `#s_date` and `#f_date` are not visible, or `#app_list` or `#applist` is visible. Do not type into later pages.

Phase logs are allowed. Do not interpolate the mailbox address or the OTP into them or into thrown `Error` messages.
