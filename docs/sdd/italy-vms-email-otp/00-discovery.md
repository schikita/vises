# Discovery — Italy VMS email OTP

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Date | 2026-11-26 |
| Explorer | not required — context gate passed from the live module and the mail.tm page |
| Closed feature | `docs/sdd/italy-vms-start-form/` stays historical. Its spec stops after the first **Далее**. |

## Where the code lives

The running app is `apps/italy-workflow`, package `@vises/italy-vms-start-form`. The closed spec’s path `apps/italy-vms-start-form` is stale. Workspace glob `apps/*` already includes this package. Lockfile still lists the old folder name; this feature does not rename the package.

| Piece | Path |
|-------|------|
| HTTP | `POST /api/italy-vms/start-form` (`StartFormController`, global prefix `api`) |
| Orchestration | `start-form.service.ts` — one browser, one context, one page, passes `body.email` |
| Driver | `utils/italy-vms-browser.utils.ts` — `runItalyVmsStartForm` |
| Step signal | `utils/italy-vms-page.utils.ts` — `waitForStepOutcome` treats success as `#next_button` count `0` |
| Typing | `utils/italy-vms-input.utils.ts` — `typeIntoField` is click + `pressSequentially` (40 ms) |
| Selectors | `constants/start-form-selectors.constants.ts` — no `#check_email_code` yet |
| Request | `dto/start-form-request.dto.ts` — `email` is `@IsEmail()` and required |
| Result | `types/start-form-result.types.ts` — no mailbox field |
| Listen | `PORT` default `8102`, host `0.0.0.0` |
| Form URL | env `ITALY_VMS_FORM_URL` (example `https://italyvms.com/autoform/`) |

`email` is only copied into `ItalyVmsStartFormInput` and typed into `#email` and `#emailcheck`. Nothing else reads it. Logs today say `phase=type-email` and do not print the address.

## Italy email step (fixture)

`site_materials/italyvms/check_email_2/check_email.html`

| Control | Selector | Notes |
|---------|----------|-------|
| Address label | `#check_email` | Text is the address the form sent |
| Code input | `#check_email_code` | Title allows digits and hyphen. Sample shape on the page is `123-456` |
| Submit | `#next_button` | `value` is `Далее ▷`. Still present on this step |

`waitForStepOutcome` is the wrong success signal here: `#next_button` does not disappear when this step appears.

Live run on 2026-11-26, after the first **Далее** for center Москва and visa Turismo, did not show `#check_email_code`. The page was **Предупреждение о предоплате** with checkbox `#prepay_valid`, `#back_button`, and `#next_button`. After that checkbox and **Далее**, the next page had `#process_accept`. After that click, the visible controls were `center_accept` (checkbox), `#back_button`, and `#next_button`. Those three consent gates sit in front of the email step.

## mail.tm

Saved fixture `site_materials/mail.tm/inbox.html` is only the inbox list:

- Wrapper classes include `mx-auto` and `max-w-7xl`.
- Messages are `ul > li > a`. The anchor wraps the row. Sample `href` is `/en/view/...`.
- Sample preview text is `no_reply@italyvms.ru` and contains `Код подтверждения: 093-842`.
- That file has no Back control and no mailbox address field.

Live page `https://mail.tm/` (redirects to `https://mail.tm/en/`), inspected 2026-11-26:

| Control | Evidence |
|---------|----------|
| Generated address | Readonly `input[type=email]#Dont_use_WEB_use_API_OK`. Label `for` is that id. The value is empty/`...` until mail.tm creates the account, then it is an email. Read `inputValue`. Do not read `localStorage` (`account` holds a token). Do not call the mail.tm HTTP API. The id text is the site’s own warning; this feature still uses the page, as the product request requires. |
| Inbox row | Same as the fixture: first `ul > li > a`. |
| Message view | Bundle for `/en/view/:id` renders `div.mx-auto.max-w-7xl.px-4.sm:px-6.md:px-8.lg:max-w-full` and its first child is the `NavBack` link (`<a>`, classes include `flex` and `items-center`, route `index`, i18n `feature.back`). That is the Back control. It is not the full `#__nuxt > ...` chain. |
| Message body | HTML is placed on `iframe.w-full` via the `srcdoc` attribute. The text fallback is `div.whitespace-pre-wrap` (`key` 1 in the message view). The OTP is not the inbox preview. |

No mailbox address is recorded in this document.

## Out of scope confirmed

No change to `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, migrations, RabbitMQ, auth, or billing. No new `*.spec.ts` / `*.test.ts`.
