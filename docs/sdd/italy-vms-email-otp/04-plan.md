# Plan — italy-vms-email-otp

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Status | **APPROVED** (plan review OKAY, `dee719ff-1b88-49ce-906c-fcea606867bd`). Live email step was not reached. |
| Date | 2026-11-26 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED** by the product request) |
| Architecture | [`01-target-architecture.md`](./01-target-architecture.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer was not required. Unresolved product unknowns: none. Dropping `email` is DEC-001. Live mail.tm controls are recorded in discovery.

## 1. Goal and acceptance

Extend `POST /api/italy-vms/start-form` so step 1 uses a mail.tm address and the next page is confirmed with that inbox’s OTP. Stop when the email-verification step advances.

Measurable: AC-01…AC-06. The live POST (AC-04) is required evidence. Lint and build do not replace it.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Start-form driver, DTO, result |
| `apps/api` | No |
| `apps/web` | No |
| `apps/workflow-worker` | No |
| `packages/*` | No |
| Root `package.json`, Compose, workspace | No |

No migration. No RabbitMQ. No new env var. Public change is this service’s JSON body only: `email` removed, `mailboxAddress` added on HTTP 200.

## 3. File map

- `apps/italy-workflow/src/modules/start-form/dto/start-form-request.dto.ts`
- `apps/italy-workflow/src/modules/start-form/types/start-form-result.types.ts`
- `apps/italy-workflow/src/modules/start-form/types/patchright-surface.types.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/mail-tm.constants.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/mail-tm.utils.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-page.utils.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-browser.utils.ts`
- `apps/italy-workflow/src/modules/start-form/start-form.service.ts`

Do not add a barrel `index.ts`. Do not add a Nest module. Do not split one helper per file.

Why one task: the contract change and the browser sequence are one user-visible behavior in one module. A first task that only drops `email` cannot fill the form. A helpers-only task is not observable on the HTTP API.

## 4. DAG

```
IVEO-TASK-001 email OTP in the existing start-form
```

No parallel work. The only owner is `apps/italy-workflow`.

## 5. Backend notes

- DI unchanged. `StartFormService` opens `context.newPage()` twice and passes both pages into `runItalyVmsStartForm`. It does not pass `body.email`.
- Driver order: open the form, `bringToFront` is optional there, goto mail.tm, read the address, then the existing center / visa / count / checkbox / first **Далее** sequence, using the mail address for both email fields.
- Replace the first-click use of `waitForStepOutcome`. After that click, pass at most three consent gates when they are visible: `#prepay_valid`, `#process_accept`, `#center_accept`. Each is a real click plus `#next_button` (DEC-011). Success is `#check_email_code` visible. Do not type `#s_date` or `#f_date`. If `waitForStepOutcome` has no caller after that, delete it.
- After the email step is visible, compare `#check_email` text to the mailbox address.
- Mail page: `bringToFront`, wait for the first `ul > li > a`, click it, read OTP, click Back, `bringToFront` the Italy page, `typeIntoField` on `#check_email_code`, click `#next_button`.
- Final `advanced` is true only when `#check_email_code` is gone. Reuse the existing validation-error reads when it stays.
- New timeouts in `start-form-timing.constants.ts`: address 45000, inbox 90000, email-step appear 20000, email-step advance 20000.
- `mail-tm.constants.ts` holds `https://mail.tm/`, `#Dont_use_WEB_use_API_OK`, `ul > li > a`, `iframe.w-full`, the text fallback `div.whitespace-pre-wrap`, the email-shape pattern, and `/Код подтверждения:\s*(\d{3}-\d{3})/`.
- Back locator is built from `main`, then `div.mx-auto.max-w-7xl`, then the direct child `a` (`:scope > a`). Not the long `#__nuxt` chain.
- OTP helper strips tags, then applies the pattern. It returns only the code. Failures throw messages with no address, no code, and no message body.
- Transaction boundary: none. One request, one browser, `finally` closes it.
- No entity, no queue, no retry of the form submit. The inbox wait is the poll inside the timeout.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| `#next_button` still on the email step | DEC-007. Do not use its disappearance as the first-step signal |
| Turismo shows a prepayment warning before the email step | DEC-011. Click `#prepay_valid` and `#next_button`, then wait for `#check_email_code`. Do not treat that page as success or as a later form |
| mail.tm address appears late | 45 s poll on the readonly input. Do not invent a value |
| Inbox empty | Do not click. 90 s timeout, HTTP 500, message without the address |
| OTP sits in iframe `srcdoc` | `getAttribute('srcdoc')`, strip tags, then the pattern. If `srcdoc` is empty, read `div.whitespace-pre-wrap` on the message view. Do not read the inbox preview |
| Back link only on the message view | Direct child `a` of the `max-w-7xl` wrapper. Inbox row anchors are nested under `ul > li` |
| Logs or 500 body leak the secret | DEC-008. Phase names only |
| Live site down | Record the blocker. Do not add a test file |
| Input id says not to use the web UI | Product request overrides that warning. Still do not call the API |

## 8. Sensitive paths

Do not edit:

- `apps/api/**`
- `apps/web/**`
- `apps/workflow-worker/**`
- `packages/**`
- `package.json` (repo root)
- `pnpm-workspace.yaml`
- `docker-compose*.yml`
- `docs/sdd/italy-vms-start-form/**`

## 9. Verification commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

HTTP calls are in the spec §8 and in IVEO-TASK-001. Record status codes and bodies with the mailbox local-part and the OTP redacted.

## 10. Decisions needed from human

None. The product request approved the behavior, including dropping `email` when it is unused. Discovery confirmed it is unused.
