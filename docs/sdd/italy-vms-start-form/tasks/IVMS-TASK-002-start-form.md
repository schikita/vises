# IVMS-TASK-002 — First-step Patchright driver and POST

| Field | Value |
|-------|-------|
| id | `IVMS-TASK-002` |
| title | Fill Italy VMS step 1 with clicks and typing |
| owner_layer | `apps/italy-vms-start-form` module `src/modules/start-form` |
| depends_on | IVMS-TASK-001 |
| status | done |
| sensitive_paths | Same forbidden paths as task 001. Do not modify `apps/api`. |

## acceptance_criteria

Spec REQ-003…REQ-014 and AC-03…AC-07. In particular:

- `POST /api/italy-vms/start-form` accepts `visaCenter`, `visaType`, `applicantCount`, `email`.
- Center and visa type are chosen by click, with keyboard fallback only when `inputValue()` did not change. `onchange` is the page’s own handler. Visa options are read from the live `#vtype` after the center selection. No hardcoded visa-type ids.
- Applicant count and both email fields are typed with `pressSequentially`. Both checkboxes and `#next_button` are clicked. The run stops on the next step.
- HTTP 200 reports `advanced` and `validationErrors`. HTTP 422 on a match failure includes `availableOptions` and does not type the email. HTTP 500 on launch failure mentions `npx patchright install chrome`.
- No top-level import from `patchright`. No `.fill(`, `selectOption`, or `.evaluate(` in this app.

## verification_commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

From `apps/italy-vms-start-form`, if Chrome is not installed for Patchright:

```bash
npx patchright install chrome
```

Start the service (`pnpm --filter @vises/italy-vms-start-form run start:dev`) with `.env` from `.env.example`.

1. Empty body, expect 400:

```bash
curl -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" -d "{}"
```

2. Discover live visa types, expect 422:

```bash
curl -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" -d "{\"visaCenter\":\"Москва (Толмачевский)\",\"visaType\":\"__discover__\",\"applicantCount\":1,\"email\":\"dobroslovp@mail.ru\"}"
```

3. Repeat the POST with `visaType` set to one `label` from `availableOptions`, `applicantCount` 1, and the same email. Record status code and the full JSON body, including `advanced`, `finalUrl`, and `validationErrors`.

If the service, Chrome, or the live site cannot be used, record the exact error. Do not add a spec or test file.

## Rules the implementer must follow

- One concern per file. Group helpers as named in the plan. No `helpers.ts`. No one-file-per-function split beyond the three utils files. No `index.ts`.
- No `enum`, no `function` keyword, explicit return types on every arrow, no `any`, no `as any`, no `as unknown as`, no `!`.
- DTO class fields do not use `!`. `strictPropertyInitialization` is off in the tsconfig from task 001, so `visaCenter: string` is valid.
- Single quotes, semicolons, 2-space indent.
- Do not import `apps/workflow-worker` code. Do not copy `set-text-field.util.ts`, `set-dropdown-field.util.ts`, or any helper that calls `fill` or `evaluate`.

## Browser contract (mandatory)

Allowed: `page.goto`, `locator.click`, `locator.focus` (select fallback only), `locator.press` of `ArrowUp` / `ArrowDown` / `Enter`, `locator.pressSequentially`, and reads (`inputValue`, `textContent`, `getAttribute`, `isChecked`, `count`, `nth`, `isVisible`, `url`, `title`). `page.waitForTimeout` is allowed between polls. Accept `dialog` events and record the message.

Forbidden: `fill`, `selectOption`, `evaluate`, `waitForFunction`, assigning `.value` or `.checked`, dispatching `input`/`change`, `insertText`, paste.

Patchright load, inside the launch function only:

```ts
const imported: unknown = await import('patchright')
```

Narrow with a type predicate `value is ItalyVmsPatchrightModule` that checks `chromium.launch` is a function. The hand-written locator type must not include `fill`, `selectOption`, or `evaluate`.

Launch: `{ headless: !headed, channel: 'chrome', timeout: 60_000 }`. `headed` comes from config `ITALY_VMS_HEADED`.

Select algorithm:

1. Read options with `locator('option')`, `nth`, `getAttribute('value')`, `textContent`.
2. Match the caller string as value or label (spec DEC-005). Multiple matches or no match → throw a typed mismatch the service maps to HTTP 422 with `availableOptions`. Do not type email.
3. `click` the select, then `click` the option (`force: true` is allowed only on the `<option>`).
4. If `inputValue()` is not the matched value: `focus`, `ArrowUp` once per option, `ArrowDown` until the value matches, `Enter`.
5. If it still does not match, fail. Do not set the value from script.

Then wait up to 20s until `#vtype` is visible and some option value is non-empty. The center value must already be the matched id so `update_visas`’s GET `/vcs/get_vtypes.htm?center=` is the page’s own request.

Type `#num_of_person`, `#email`, and `#emailcheck` with `pressSequentially` and delay 40ms from constants. Click `#pers_info`, `#mobil_info`, and `#next_button` once each.

`advanced` is true only when `#next_button` count is 0 after the click settles (poll up to 20s). Otherwise collect `#last_error_return` and visible `.poshytip` text into `validationErrors`. Close the browser in `finally`.

Response type `ItalyVmsStartFormResult`: `advanced`, `startUrl`, `finalUrl`, `pageTitle`, `selectedCenter`, `selectedVisaType`, `applicantCount`, `validationErrors`. Do not put email on the result.

Wire `StartFormModule` into `AppModule`. Controller route `@Controller('italy-vms')` `@Post('start-form')`.

## IMPLEMENTATION AGENT PROMPT

Implement IVMS-TASK-002 exactly. After build, run the three HTTP calls against the live form URL from `.env`. Record status codes and bodies in your completion report. Use email `dobroslovp@mail.ru` only as the JSON email field. Pick the visa type from the live 422 `availableOptions` for center `Москва (Толмачевский)`. Do not fill any later page. Do not modify `apps/api`. Do not create a test file.
