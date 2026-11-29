# Target architecture — italy-vms-email-otp

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Status | **APPROVED** with the spec |
| Spec | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |

## Process boundary

Same Nest process as the closed start-form feature. No new app, no new module, no shared package.

| Boundary | Decision |
|----------|----------|
| Package | `@vises/italy-vms-start-form` |
| Path | `apps/italy-workflow` |
| Endpoint | Existing `POST /api/italy-vms/start-form` |
| State | One HTTP request owns one browser and one context, then closes them |
| Pages | Two pages in that context: Italy form and `https://mail.tm/` |
| Data stores | None. No TypeORM, no RabbitMQ, no mail.tm API client |
| Upstream | `ITALY_VMS_FORM_URL` and the mail.tm page |
| Callers | Any HTTP client. `apps/api` is not wired |

## Module layout

Stay inside `apps/italy-workflow/src/modules/start-form/`.

```
dto/start-form-request.dto.ts          drop email
types/start-form-result.types.ts       drop input email, add mailboxAddress
types/patchright-surface.types.ts      add bringToFront only
constants/start-form-selectors.constants.ts
constants/start-form-timing.constants.ts
constants/mail-tm.constants.ts         new
utils/mail-tm.utils.ts                 new
utils/italy-vms-browser.utils.ts       sequence
utils/italy-vms-page.utils.ts          email-step waits
start-form.service.ts                  second page, stop passing body.email
```

`StartFormModule` and DI stay as they are. `StartFormService` still injects only `ConfigService`. Mail helpers are not methods on the service.

Config, health, `main.ts`, and `app.module.ts` stay unchanged. No `src/shared/` move: only this feature uses Patchright.

## Runtime sequence

1. Service launches Chrome through the existing lazy `import('patchright')`, opens one context, then two pages.
2. The driver opens the Italy form, then, before any form control is clicked or typed, opens `https://mail.tm/` on the second page and reads the generated address.
3. The driver fills step 1 with that address and clicks the first **Далее**.
4. If the prepayment warning (`#prepay_valid`) is showing, it clicks that checkbox and **Далее**, then waits until `#check_email_code` is visible. `#next_button` remaining on the page is not a failure.
5. It uses the already-open mail page, waits for a new inbox row, opens the first row, reads the OTP, clicks Back, then types the OTP on the Italy page and clicks **Далее** again.
6. `advanced` is true only when the email-verification step is gone. Later Italy pages are not filled.
7. `finally` closes the browser. Both pages die with it.

## What this architecture refuses

- A second browser or a second context for mail.tm.
- The mail.tm HTTP API, `localStorage`, or a hardcoded mailbox address.
- `locator.fill`, `selectOption`, scripted values, clipboard paste.
- Logging the mailbox address or the OTP.
- Editing `apps/api`, `apps/web`, `apps/workflow-worker`, or the closed `italy-vms-start-form` docs.
