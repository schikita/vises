# IVEO-TASK-001 — Verify Italy step 1 with a mail.tm OTP

| Field | Value |
|-------|-------|
| id | `IVEO-TASK-001` |
| title | Verify Italy step 1 with a mail.tm OTP |
| owner_layer | `apps/italy-workflow` module `src/modules/start-form` |
| depends_on | none |
| status | planned |
| sensitive_paths | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `docs/sdd/italy-vms-start-form/` |

## acceptance_criteria

Spec REQ-001…REQ-013 and AC-01…AC-06.

- Request body is `visaCenter`, `visaType`, `applicantCount`. `email` is rejected.
- After the Italy form is open, and before any Italy control is used, open `https://mail.tm/` on a second page in the same context. Read `#Dont_use_WEB_use_API_OK`. Type that value into `#email` and `#emailcheck`.
- Keep center, visa type, applicant count, both consent checkboxes, and the first `#next_button` click.
- After the first `#next_button`, if `#prepay_valid` is visible and `#check_email_code` is not, click `#prepay_valid` and `#next_button`. Then wait for `#check_email_code`. Do not treat a still-present `#next_button` as “still on step 1”. Do not fill trip-date or applicant fields.
- Click the first `ul > li > a` only after it exists. Read the `\d{3}-\d{3}` token after `Код подтверждения:` from the opened message. Click the Back `a` ( `main`, then `div.mx-auto.max-w-7xl`, then direct child `a` ) before typing the code.
- Type the code with `typeIntoField` and click `#next_button`. `advanced: true` only when `#check_email_code` is gone. Do not fill a later page.
- HTTP 200 includes `mailboxAddress`. Logs and error messages do not include the address or the OTP.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

The package `lint` script is `node -e "process.exit(0)"` (no ESLint config in this app). `build` is `nest build` and is the typecheck. Convention compliance is still mandatory under `.cursor/rules/file-separation.mdc`, `.cursor/rules/typescript-conventions.mdc`, and `.cursor/rules/nestjs-structure.mdc`.

If `apps/italy-workflow/.env` is missing, copy `.env.example` to `.env` for the local run. Do not commit `.env`.

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

From PowerShell, after the process listens on port 8102:

```powershell
curl.exe -s -D - http://127.0.0.1:8102/api/health
curl.exe -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" -d "{}"
curl.exe -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body-with-email.json"
curl.exe -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" --data-binary "@body.json"
```

`body.json` is `{"visaCenter":"Москва (Толмачевский)","visaType":"Turismo","applicantCount":1}` saved as UTF-8. `body-with-email.json` is the same plus `"email":"caller@example.com"`. Do not commit those files if they are only for the call.

Record status codes and bodies. Redact the mailbox local-part and do not record the OTP. If the service, Chrome, Italy VMS, or mail.tm cannot be reached, record the exact error. Do not add a spec or test file.

## Rules the implementer must follow

- Types in `*.types.ts`, constants in `*.constants.ts`, helpers in `*.utils.ts`, DTO in `*.dto.ts`. Related mail helpers share `mail-tm.utils.ts`. No helper functions in the service or in a type file. No one-file-per-helper split. No `index.ts` barrel that declares symbols.
- No `enum`, no `function` keyword, explicit return types, no `any`, no `as any`, no `as unknown as`, no `!`.
- DTO fields do not use `!`. `strictPropertyInitialization` is off.
- Single quotes, semicolons, 2-space indent.
- No top-level import from `patchright`. The hand-written page type may gain `bringToFront(): Promise<void>`. It must not gain `fill`, `selectOption`, or `evaluate`.
- Allowed driving calls: `goto`, `bringToFront`, `locator.click`, `pressSequentially`, and reads (`inputValue`, `textContent`, `getAttribute`, `count`, `nth`, `isVisible`, `url`, `title`). `waitForTimeout` between polls is allowed.
- Forbidden: `fill`, `selectOption`, `evaluate`, `waitForFunction`, `insertText`, paste, reading `localStorage`, calling `api.mail.tm`.

## Sequence the driver must implement

1. Existing launch and form `goto`.
2. On the second page, `goto` `https://mail.tm/` and poll `#Dont_use_WEB_use_API_OK` until `inputValue` matches the email-shape constant (45 s).
3. Existing center, visa type, and applicant count.
4. `typeIntoField` the mailbox address into `#email` and `#emailcheck`.
5. Click `#pers_info`, `#mobil_info`, `#next_button`.
6. After the first Далее, repeat at most three times: poll 20 s for `#check_email_code`. If it is visible, stop. Else click the visible one of `#prepay_valid`, `#process_accept`, `#center_accept` and then `#next_button`. If none of those is visible, stop. If the email step is not reached, return `advanced: false`, `mailboxAddress`, and validation errors. Do not open the inbox. Do not click any other control.
7. `#check_email` text must equal the mailbox address.
8. `bringToFront` the mail page. Poll `ul > li > a` until count ≥ 1 (90 s). Click `nth(0)`.
9. Read `iframe.w-full` `srcdoc`. Also read `div.whitespace-pre-wrap` when `srcdoc` is missing, empty, or does not contain the code. Do not read the inbox preview. Strip tags, match `Код подтверждения:` and capture `(\d{3}-\d{3})`.
10. Click Back: `page.locator('main').locator('div.mx-auto.max-w-7xl').locator(':scope > a')`.
11. `bringToFront` the Italy page. `typeIntoField` on `#check_email_code`. Click `#next_button`.
12. Poll until `#check_email_code` is gone (20 s). That is `advanced: true`. If it remains, `advanced: false` plus validation errors. Do not touch later controls.

Phase logs are allowed. Do not interpolate the address or the code into them or into thrown `Error` messages.
