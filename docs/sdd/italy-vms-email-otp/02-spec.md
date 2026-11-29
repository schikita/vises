# Spec — Italy VMS email OTP

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Document home | **`docs/sdd/italy-vms-email-otp/`** (authoritative) |
| Spec SoT | this file |
| Status | **APPROVED** |
| Updated | 2026-11-26 |
| Approval | The 2026-11-26 product request is the approval. It says not to stop at a spec. |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Closed spec | `docs/sdd/italy-vms-start-form/02-spec.md` remains the historical step-1 contract |

---

## 1. Goal and scope

### 1.1 Goal

After the existing Italy VMS first step, the same browser context verifies the email with the OTP from a mail.tm inbox that the workflow itself created. The HTTP caller does not supply that address.

### 1.2 In scope

- `apps/italy-workflow` start-form flow only.
- Two pages, one Patchright context.
- Read the mail.tm address, type it into `#email` and `#emailcheck`, submit step 1, open the new inbox message, read the code after `Код подтверждения:`, click Back, type the code into `#check_email_code`, submit, stop.
- HTTP 200 includes `mailboxAddress`.
- Drop the required request field `email`.

### 1.3 Non-goals

| Non-goal | Why |
|----------|-----|
| Later Italy form pages | Stop once the email-verification step advances |
| `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*` | Caller integration is a later change |
| mail.tm HTTP API | The product request uses the web page |
| Database, RabbitMQ, auth, billing, Docker | Unchanged |
| Editing `docs/sdd/italy-vms-start-form/` | Historical |
| A hardcoded mailbox address or OTP | Both come from the live pages |
| New `*.spec.ts` or `*.test.ts` | Prove it with the HTTP call |

---

## 2. Decisions

| ID | Decision |
|----|----------|
| **DEC-001** | Drop `email` from `StartFormRequestDto` and from `ItalyVmsStartFormInput`. Nothing else consumed it. A body that still sends `email` is HTTP 400 (`forbidNonWhitelisted` is already on). |
| **DEC-002** | The address typed into the form is the value of the live mail.tm field `#Dont_use_WEB_use_API_OK` after it matches an email shape. Do not read `localStorage`. Do not call `api.mail.tm`. |
| **DEC-003** | Open `https://mail.tm/` (constant, not a new env var) on a second page in the same context. Do this after the Italy form document is open and before any Italy control is clicked or typed. Leave that page open. |
| **DEC-004** | Inbox row is the first `ul > li > a`. Do not click an empty list. Do not click a later anchor. |
| **DEC-005** | OTP is the `\d{3}-\d{3}` token after the words `Код подтверждения:`. Read it from the opened message: `iframe.w-full` `srcdoc` first, otherwise the text-fallback `div.whitespace-pre-wrap` inside the message card. Strip tags before the match. Do not take the code from the inbox preview. |
| **DEC-006** | Back is the direct-child `a` of the message-view content wrapper: locate `main`, then the `div` whose class contains `mx-auto` and `max-w-7xl`, then that `a`. Do not hard-code the `#__nuxt > div > div.flex...` chain. Click Back before typing the OTP. |
| **DEC-007** | The email step is reached when `#check_email_code` is visible, not when `#next_button` disappears. Second **Далее** on that step succeeds when `#check_email_code` is gone. Do not fill trip dates, applicants, or passport pages. |
| **DEC-008** | HTTP 200 includes `mailboxAddress` (the address that was typed). Logs, thrown messages, and HTTP 500 bodies must not contain the address or the OTP. |
| **DEC-009** | Typing stays `typeIntoField` (`click` + `pressSequentially`). Same rule for `#check_email_code`. No `fill`, no paste, no Ctrl+V. |
| **DEC-010** | Timeouts live in `*.constants.ts`. Address wait 45 s. Inbox wait 90 s. Email-step appear and email-step advance each 20 s. Poll interval stays 250 ms. |
| **DEC-011** | Live Italy, after the first **Далее** for Turismo, shows three consent gates before the email step, each with `#back_button` and `#next_button` and no `#check_email_code`. In order they are `#prepay_valid`, `#process_accept`, and `#center_accept`. Click a gate only when that checkbox is visible, then `#next_button`. Stop at the first page that shows `#check_email_code`. At most these three gates. Do not click any other control. |

---

## 3. Requirements

| ID | Requirement |
|----|-------------|
| **REQ-001** | `POST /api/italy-vms/start-form` accepts `visaCenter`, `visaType`, and `applicantCount` only. `email` is rejected as an unknown property. |
| **REQ-002** | One browser, one context, two pages. The mail page is opened at `https://mail.tm/` before the first Italy click or keypress and stays open until the browser closes. |
| **REQ-003** | Read the mailbox from `#Dont_use_WEB_use_API_OK` with `inputValue`. Wait until the value matches an email shape. If it never does, fail without inventing an address and without logging a value. |
| **REQ-004** | Type that address into `#email` and `#emailcheck` with `pressSequentially`. Do not type a caller-supplied email. The rest of step 1 is unchanged: center, visa type, applicant count, `#pers_info`, `#mobil_info`, then `#next_button`. |
| **REQ-005** | After the first **Далее**, wait until `#check_email_code` is visible. If `#prepay_valid`, `#process_accept`, or `#center_accept` is visible first (DEC-011), click that visible checkbox and `#next_button`, then keep waiting for `#check_email_code`. At most those three gates. While waiting, `#next_button` may still be present. If the email step does not appear, return HTTP 200 `advanced: false` with the existing validation text, and include `mailboxAddress`. Do not open the inbox in that case. |
| **REQ-006** | Before typing the OTP, `#check_email` text must equal the mailbox address. If it does not, fail with a message that contains neither address. |
| **REQ-007** | On the mail page, wait until `ul > li > a` count is at least 1, then click index 0. |
| **REQ-008** | On the opened message, read the confirmation code (DEC-005). If it is missing, fail without the message body in the error or the logs. |
| **REQ-009** | Click the Back anchor (DEC-006), then return to the Italy page (`bringToFront` on that page). Click `#check_email_code` and type only the code with `pressSequentially`. Click `#next_button`. |
| **REQ-010** | `advanced` is true only when `#check_email_code` is no longer visible after that second click settles. Do not click or type on any later Italy form control. |
| **REQ-011** | HTTP 200 body includes `mailboxAddress`. Phase logs may name the phase. They must not include the address or the code. |
| **REQ-012** | The browser closes after success, mismatch, validation, and unexpected errors. |
| **REQ-013** | Patchright stays dynamically imported inside the launch function. The hand-written surface still has no `fill`, `selectOption`, or `evaluate`. |

---

## 4. HTTP contract

### 4.1 Request

`POST /api/italy-vms/start-form`

```json
{
  "visaCenter": "Москва (Толмачевский)",
  "visaType": "Turismo",
  "applicantCount": 1
}
```

### 4.2 HTTP 200

The browser attempt finished. `mailboxAddress` is the address read from mail.tm.

```json
{
  "advanced": true,
  "startUrl": "https://italyvms.com/autoform/",
  "finalUrl": "https://italyvms.com/autoform/?...",
  "pageTitle": "",
  "selectedCenter": { "value": "1", "label": "Москва (Толмачевский)" },
  "selectedVisaType": { "value": "13", "label": "Turismo" },
  "applicantCount": 1,
  "mailboxAddress": "<address read from mail.tm>",
  "validationErrors": []
}
```

`advanced: false` is still HTTP 200 when the first step stays up or the email step stays up after the second **Далее**. `validationErrors` then carries the page text. `mailboxAddress` is still present when the mailbox was read.

### 4.3 HTTP 400

Validation pipe failure, including a body that still contains `email`.

### 4.4 HTTP 422

Unchanged center or visa-type mismatch: `field` and `availableOptions`. The mailbox address is not part of this body.

### 4.5 HTTP 500

Browser launch, navigation, address not ready, inbox timeout, missing OTP, address mismatch on `#check_email`, or a selection that did not change. The body `message` must not contain the mailbox address or the OTP. Launch failures still include `npx patchright install chrome`.

---

## 5. Browser interaction contract

Allowed, in addition to the closed feature’s click, `pressSequentially`, and read calls:

| Action | Call |
|--------|------|
| Second page | `context.newPage` |
| Show a page | `page.bringToFront` |
| Open mail.tm | `page.goto` |
| Read address | `inputValue` on `#Dont_use_WEB_use_API_OK` |
| Read OTP source | `getAttribute('srcdoc')` on `iframe.w-full`, or `textContent` of the text fallback |
| Inbox and Back | `locator.click` |

Forbidden, same as the closed feature:

- `locator.fill`, `page.fill`
- `selectOption`
- `page.evaluate`, `locator.evaluate`, `page.waitForFunction`
- Assigning `.value` or `.checked`
- `dispatchEvent` of `input` or `change`
- `keyboard.insertText` and any paste (`Control+v`, `Meta+v`)
- Reading `localStorage` or calling the mail.tm API

Per-character delay stays 40 ms. `page.waitForTimeout` between polls is allowed.

---

## 6. Constraints

| ID | Constraint |
|----|------------|
| **CON-001** | One concern per file. Mail selectors, the OTP pattern, the mail URL, and the email-shape pattern live in `mail-tm.constants.ts`. Timeouts live in `start-form-timing.constants.ts`. Mail helpers share `mail-tm.utils.ts`. They are not methods on the service and not functions in a type file. |
| **CON-002** | No `enum`. No `function` declarations. Every function has an explicit return type. No `any`, `as any`, `as unknown as`, or `!`. |
| **CON-003** | No new `*.spec.ts`, `*.test.ts`, `*.spec.tsx`, or `*.test.tsx`. |
| **CON-004** | Do not modify `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `docs/sdd/italy-vms-start-form/`. |
| **CON-005** | Nest layout stays `src/modules/start-form/`. No new feature module. |
| **CON-006** | `lint` stays the package’s existing no-op script. `nest build` is the typecheck. |

---

## 7. Acceptance criteria

| ID | Criterion |
|----|-----------|
| **AC-01** | `POST` with `email` returns HTTP 400. `POST` with `visaCenter`, `visaType`, and `applicantCount` is accepted by the pipe. |
| **AC-02** | The address typed into `#email` and `#emailcheck` is the mail.tm field value, not a request field. |
| **AC-03** | The run reaches `#check_email_code`, opens the first inbox message, types only the `Код подтверждения:` code, clicks Back before that typing, and clicks the second **Далее**. |
| **AC-04** | HTTP 200 on a finished attempt includes `mailboxAddress` and `advanced`. `advanced: true` means the email step has gone. No later Italy page is filled. |
| **AC-05** | Application logs for that run do not contain the mailbox address or the OTP. |
| **AC-06** | Lint and `nest build` exit 0. No new test file exists. |

---

## 8. Verification

Start from the repo root. If `apps/italy-workflow/.env` is missing, copy `.env.example` to `.env` for the local run and do not commit it.

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

Then:

1. `GET http://127.0.0.1:8102/api/health` → 200 `{"ok":true}`.
2. `POST /api/italy-vms/start-form` with `{}` → 400.
3. `POST` with `visaCenter`, `visaType`, `applicantCount`, and `email` → 400.
4. `POST` with `visaCenter` `Москва (Толмачевский)`, `visaType` `Turismo`, `applicantCount` 1, and no `email`. Record the status code and the body. Expect HTTP 200, `mailboxAddress` present, and `advanced` true when both sites accept the run.

If the service, Chrome, Italy VMS, or mail.tm cannot be reached, record that environment blocker. Do not add a test file. Do not write the mailbox address or the OTP into the service logs. The verification note may say that `mailboxAddress` was present and may record its domain; it must not record the local part or the OTP.
