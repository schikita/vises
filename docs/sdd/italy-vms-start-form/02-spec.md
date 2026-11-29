# Spec — Italy VMS start form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Document home | **`docs/sdd/italy-vms-start-form/`** (authoritative) |
| Spec SoT | [`02-spec.md`](./02-spec.md) (this file) |
| Status | **APPROVED** |
| Updated | 2026-11-26 |
| Approval | The 2026-11-26 implementation request is the product approval for this first step. DEC-001…DEC-012 record names the request left open. |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Materials | `site_materials/italyvms/` (fixture). Live page is the target. |

---

## 1. Goal and scope

### 1.1 Goal

A new NestJS service opens the Italy VMS public booking form and completes **step 1 only** by real Patchright clicks and typing. The HTTP caller supplies the visa center, the visa type, the number of applicants, and the email.

### 1.2 In scope

- New app `apps/italy-vms-start-form` (`@vises/italy-vms-start-form`).
- `GET /api/health`.
- `POST /api/italy-vms/start-form`.
- Live navigation to `ITALY_VMS_FORM_URL`.
- Click/type sequence for `#center`, `#vtype`, `#num_of_person`, `#email`, `#emailcheck`, `#pers_info`, `#mobil_info`, `#next_button`.
- Response that says whether the next step was reached and includes page validation text when it was not.
- `.env.example` and lazy Patchright load.
- Local HTTP verification against the live form. No new spec or test files.

### 1.3 Non-goals

| Non-goal | Why |
|----------|-----|
| Later Italy form pages | Stop after step 1 advances or stays with errors |
| Editing `apps/api`, `apps/web`, `apps/workflow-worker` | Caller integration is a later change |
| Shared package / DTO publish | This service’s HTTP body is local |
| Database, RabbitMQ, auth, billing, Docker | Not required to fill step 1 |
| Root `dev` script | `pnpm dev` stays api + worker + web |
| Hardcoded center, visa type, applicant count, or email | Caller body only. The allowed verification address is a request body, not a constant |
| `locator.fill`, `selectOption`, scripted DOM values, scripted `input`/`change`, scripted `checked`, clipboard paste | Product constraint |

---

## 2. Decisions

| ID | Decision |
|----|----------|
| **DEC-001** | Package `@vises/italy-vms-start-form` at `apps/italy-vms-start-form`. Workspace glob already includes it. |
| **DEC-002** | Form URL env name is `ITALY_VMS_FORM_URL`. Committed example value is `https://italyvms.com/autoform/`. Code reads configuration. There is no URL literal used as the navigation target. |
| **DEC-003** | `PORT` env, default `8102`, bind `0.0.0.0`. |
| **DEC-004** | `POST /api/italy-vms/start-form` with JSON fields `visaCenter`, `visaType`, `applicantCount`, `email`. |
| **DEC-005** | Match center and visa type by exact option `value` or by visible label (trim). Compare labels case-sensitively first, then case-insensitively. Placeholder value `0` is never a successful center match. |
| **DEC-006** | Text is `locator.click` then `locator.pressSequentially`. Selects are `locator.click` on the `<select>`, then `locator.click` on the matching `<option>`. If `inputValue()` is still wrong, focus the select and move with `ArrowUp` / `ArrowDown` / `Enter`. Checkboxes and `#next_button` are `locator.click`. |
| **DEC-007** | Launch `channel: 'chrome'`. Headless unless `ITALY_VMS_HEADED=true`. Document `npx patchright install chrome`. Dynamic `import('patchright')` only inside the launch function. |
| **DEC-008** | Completed browser attempt returns HTTP 200 with `advanced`. Unmatched center or visa type returns HTTP 422 and includes `availableOptions` from the live page. Browser launch failure returns HTTP 500 and includes the install hint when launch is what failed. |
| **DEC-009** | On center or visa mismatch, close the browser before typing email or applicant count. |
| **DEC-010** | Logs must not contain the email address. |
| **DEC-011** | No `*.spec.ts` or `*.test.ts`. Prove the feature with the HTTP calls in the tasks. |
| **DEC-012** | `.env.example` is committed. `.env` stays gitignored. `start:dev` loads `.env` with Node `--env-file-if-exists=.env`. |

---

## 3. Requirements

| ID | Requirement |
|----|-------------|
| **REQ-001** | The app boots only when `ITALY_VMS_FORM_URL` is a non-empty absolute `http` or `https` URL. |
| **REQ-002** | `GET /api/health` returns 200 `{ "ok": true }`. |
| **REQ-003** | `POST /api/italy-vms/start-form` rejects a body that fails class-validator with HTTP 400. Unknown properties are rejected. `applicantCount` is an integer ≥ 1. `email` is an email. `visaCenter` and `visaType` are non-empty strings. |
| **REQ-004** | The service opens `ITALY_VMS_FORM_URL` from configuration. |
| **REQ-005** | It activates `#center` by a real click, then clicks the `<option>` that matches the caller (DEC-005). The page’s own `onchange` path must run. Keyboard fallback (DEC-006) is used only when the click left `inputValue()` unchanged. The service never assigns the select value from script. |
| **REQ-006** | After the center value is the matched option, wait until `#vtype` is visible and has at least one `<option>` whose value is non-empty. Ignore spinner `#tmp_vtype_img` as a success signal. Timeout is a constant in `*.constants.ts` (20 seconds). Do not invent visa-type ids. |
| **REQ-007** | Click `#vtype`, then click the matching `<option>` using the same click-then-keyboard rule. Matching uses the options present after REQ-006. |
| **REQ-008** | Click `#num_of_person` and type the applicant count with `pressSequentially` (digits only, per-character delay from constants). |
| **REQ-009** | Click `#email` and type the email with `pressSequentially`. Click `#emailcheck` and type the same email with `pressSequentially`. Do not paste. Do not send Ctrl+V. |
| **REQ-010** | Click `#pers_info` and `#mobil_info`. |
| **REQ-011** | Click `#next_button` once. Do not call `document.dataform.submit` from the automation. Do not interact with any control that appears after the first step. |
| **REQ-012** | `advanced` is true only when `#next_button` is no longer in the document after the click settles (navigation or DOM replacement). Otherwise `advanced` is false and `validationErrors` includes `#last_error_return` when it is non-empty, plus visible poshytip text when present. |
| **REQ-013** | The browser closes after success, mismatch, page validation, and unexpected errors. |
| **REQ-014** | Patchright is not imported at module top level (`import` or `import type` from `'patchright'`). |

---

## 4. HTTP contract

### 4.1 Request

`POST /api/italy-vms/start-form`

```json
{
  "visaCenter": "Москва (Толмачевский)",
  "visaType": "label or value read from the live page",
  "applicantCount": 1,
  "email": "dobroslovp@mail.ru"
}
```

`visaCenter` may be a label (`Москва (Толмачевский)`) or an option value (`1`). Same rule for `visaType`. The verification email is supplied by the caller. It is not a default in code.

### 4.2 HTTP 200

The attempt finished in the browser.

```json
{
  "advanced": true,
  "startUrl": "https://italyvms.com/autoform/",
  "finalUrl": "https://italyvms.com/autoform/?...",
  "pageTitle": "",
  "selectedCenter": { "value": "1", "label": "Москва (Толмачевский)" },
  "selectedVisaType": { "value": "", "label": "" },
  "applicantCount": 1,
  "validationErrors": []
}
```

`advanced: false` is still HTTP 200 when the click on `#next_button` ran and the first step stayed up. `validationErrors` then carries the page text.

### 4.3 HTTP 422

The center or visa type was not on the live control, or more than one option matched. Body:

```json
{
  "statusCode": 422,
  "message": "Visa type was not found on the live page",
  "field": "visaCenter",
  "availableOptions": [{ "value": "1", "label": "Москва (Толмачевский)" }]
}
```

`field` is `visaCenter` or `visaType`. `availableOptions` are the options read from the page, excluding the center placeholder `0`. The email is not part of this body.

### 4.4 HTTP 400

Validation pipe failure (missing field, bad email, non-integer count, extra property).

### 4.5 HTTP 500

Browser launch, navigation, or a selection that did not change after click and keyboard. Launch failures include the text `npx patchright install chrome`.

---

## 5. Browser interaction contract

Allowed Patchright calls for driving the form:

| Action | Call |
|--------|------|
| Open | `page.goto` |
| Focus a control | `locator.click`, and `locator.focus` only as the keyboard fallback on a `<select>` |
| Choose an option | `locator.click` on the `<option>`, then `locator.press('ArrowUp' \| 'ArrowDown' \| 'Enter')` if the value did not change |
| Type | `locator.pressSequentially(text, { delay })` |
| Checkbox and Next | `locator.click` |
| Read | `inputValue`, `textContent`, `getAttribute`, `isChecked`, `count`, `nth`, `isVisible`, `page.url`, `page.title`, `locator.count` |

Forbidden for this feature:

- `locator.fill`, `page.fill`
- `selectOption`
- `page.evaluate`, `locator.evaluate`, `page.waitForFunction`
- Assigning `.value` or `.checked` in any script the service injects
- `dispatchEvent` of `input` or `change`
- `keyboard.insertText` and any paste (`Control+v`, `Meta+v`)
- `as unknown as` to silence the Patchright import (narrow with a type predicate instead)

Reading option labels through locator APIs is required. It is not field entry.

Keyboard fallback for a native select: focus the select, press `ArrowUp` once per option so the highlight is on the first option, press `ArrowDown` until `inputValue()` equals the matched option value, then press `Enter`. If the value is still wrong, fail the request. Do not set the value from script.

`#vtype` wait: after the center `inputValue()` equals the matched value, wait until the select is visible and an option with a non-empty value exists, up to 20 seconds. The spinner may be absent. Do not treat the spinner as the ready signal.

Per-character delay constant: 40 ms.

Navigation timeout constant: 45 seconds. After `#next_button` click, poll up to 20 seconds for `#next_button` to disappear or for `#last_error_return` to become non-empty. `page.waitForTimeout` between polls is allowed. `waitForFunction` is not.

Accept unexpected `dialog` events so an `alert` cannot stall the click. Append the dialog message to `validationErrors`. Do not treat a dialog as `advanced`.

---

## 6. Constraints

| ID | Constraint |
|----|------------|
| **CON-001** | One concern per file. Types, constants, utils, dto, controller, service, and module are separate. Related input helpers share `italy-vms-input.utils.ts`. Browser launch helpers share `italy-vms-browser.utils.ts`. Page wait/read helpers share `italy-vms-page.utils.ts`. |
| **CON-002** | No `enum`. No `function` declarations. Every function has an explicit return type. No `any`, `as any`, `as unknown as`, or `!`. |
| **CON-003** | No new `*.spec.ts`, `*.test.ts`, `*.spec.tsx`, or `*.test.tsx` under `apps/*` or `packages/*`. |
| **CON-004** | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, or Docker Compose. `pnpm-lock.yaml` may change when the new package is installed. |
| **CON-005** | Nest layout: feature code under `src/modules/<feature>/`. Bootstrap files `main.ts` and `app.module.ts` only at `src/`. |
| **CON-006** | `lint` matches the other Nest apps (`node -e "process.exit(0)"`) because the repo has no ESLint config. `nest build` is the typecheck. |

---

## 7. Acceptance criteria

| ID | Criterion |
|----|-----------|
| **AC-01** | `pnpm --filter @vises/italy-vms-start-form run lint` exits 0. `pnpm --filter @vises/italy-vms-start-form run build` exits 0. |
| **AC-02** | With `.env` copied from `.env.example`, the running service answers `GET /api/health` with 200 and `{ "ok": true }`. |
| **AC-03** | `POST /api/italy-vms/start-form` with an empty body returns 400. |
| **AC-04** | A first POST with `visaCenter` `Москва (Толмачевский)`, `applicantCount` 1, email `dobroslovp@mail.ru`, and a visa type that is not on the page returns 422 and `availableOptions` taken from the live `#vtype` after that center is selected. |
| **AC-05** | A second POST uses `visaCenter` `Москва (Толмачевский)` (or its option value) and a `visaType` label or value from that 422 list, `applicantCount` 1, and email `dobroslovp@mail.ru`. The response status and body are recorded. `advanced` states whether `#next_button` is gone. When `advanced` is false, `validationErrors` is present. |
| **AC-06** | `apps/api` has no diff. No new `*.spec.ts` or `*.test.ts` file exists for this feature. |
| **AC-07** | Source search of the new app shows no top-level `from 'patchright'`, no `.fill(`, no `selectOption`, and no `.evaluate(`. |

---

## 8. Verification

Start (repo root, service left running):

```bash
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Calls (service on port 8102):

```bash
curl -s -D - http://127.0.0.1:8102/api/health
curl -s -D - -X POST http://127.0.0.1:8102/api/italy-vms/start-form -H "Content-Type: application/json" -d "{\"visaCenter\":\"Москва (Толмачевский)\",\"visaType\":\"__discover__\",\"applicantCount\":1,\"email\":\"dobroslovp@mail.ru\"}"
```

Then repeat the POST with `visaType` set to a label from `availableOptions`.

If the process cannot start, or Chrome cannot launch, or the live site cannot be opened, record that blocker. Do not add a spec file.

Lint and build:

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```
