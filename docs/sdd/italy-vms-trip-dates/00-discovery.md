# Discovery — Italy VMS trip dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Date | 2026-11-27 |
| Explorer | [Explore Italy trip dates](6387b269-0fa4-4b2f-b98f-5b16ceb8e9e8). Confidence high. |
| Closed feature | `docs/sdd/italy-vms-start-form/` stays historical. |
| Prior feature | `docs/sdd/italy-vms-email-otp/` stays historical. It stopped when the live Turismo run showed the date fields and never showed `#check_email_code`. |

## Where the code lives

Package `@vises/italy-vms-start-form` at `apps/italy-workflow`. Module `src/modules/start-form`. No `src/shared/`. `AppModule` imports config, health, and start-form only.

| Piece | Path |
|-------|------|
| HTTP | `POST /api/italy-vms/start-form` (`StartFormController`, global prefix `api`, `@HttpCode(200)`) |
| Port | default `8102` |
| Orchestration | `start-form.service.ts` — one browser, one context, Italy page plus mail.tm page |
| Driver | `utils/italy-vms-browser.utils.ts` — `runItalyVmsStartForm` (lines 151–321) |
| Waits | `utils/italy-vms-page.utils.ts` — `waitForItalyVmsAnyControlVisible` polls `isVisible` |
| Typing | `utils/italy-vms-input.utils.ts` — `typeIntoField` is click + `pressSequentially` (40 ms). `readSelectOptions` reads `option` value and text |
| Selectors | `constants/start-form-selectors.constants.ts` — no `#s_date` or `#f_date` |
| Request | `dto/start-form-request.dto.ts` — `visaCenter`, `visaType`, `applicantCount`. No date field. Unknown properties are HTTP 400 |
| Result | `types/start-form-result.types.ts` — `advanced`, `validationErrors`, `mailboxAddress` |
| Surface | `types/patchright-surface.types.ts` — no `fill`, `selectOption`, or `evaluate` |

`runItalyVmsStartForm` never fills trip dates. After center, visa type, applicant count, both email fields, `#pers_info`, `#mobil_info`, and the first `#next_button`, it watches only `#check_email_code`, `#prepay_valid`, `#process_accept`, and `#center_accept`. A visible consent checkbox is clicked, then `#next_button`, at most three times. `#check_email_code` takes the OTP path and treats success as that field becoming hidden. If the email field never appears, the function returns HTTP-mapped `advanced: false` and does not open the inbox.

The 2026-11-27 Turismo run recorded in `docs/sdd/italy-vms-email-otp/05-tasks.md` clicked those three consent gates and then saw `s_date:text, f_date:text, back_button:button, next_button:button`. `#check_email_code` did not appear. The response was HTTP 200, `advanced` false, `validationErrors` `[]`.

## Trip-dates fixture

`site_materials/italyvms/trip_dates_3/layout.html` is a form fragment. Heading `Даты поездки`. No `<script>` and no datepicker options (`yearRange`, `minDate`, `maxDate`, `dateFormat`).

| Control | Evidence |
|---------|----------|
| `#s_date` | `type="text"`, `maxlength="10"`, `placeholder="__.__.____"`, `value=""`, class `input_width input_gen hasDatepicker` |
| `#f_date` | Same attributes |
| Trigger | Immediate sibling `img.ui-datepicker-trigger` on each field. No id |
| Example | Separate cell text `31.12.1900` next to `пример:`. Not the input value |
| `#next_button` | `type="button"`, value `Далее ▷`, `onclick="go_button('forward')"` |
| `#back_button` | value `◁ Назад`. Out of scope |

A search of `site_materials/italyvms/` found no datepicker popup DOM and no year or month dropdown. The popup (`#ui-datepicker-div`) is created at runtime. The only related saved line is `$('#ui-datepicker-div').css('font-size', '12')` in earlier full-page saves. Assumption: `hasDatepicker` plus the trigger image means a jQuery UI datepicker was attached when the fragment was saved. Its year range is not in the repo.

## Next page, recognition only

`site_materials/italyvms/applicators_list_4/layout.html` heading `Список заявителей ( 0 / 1 )`. Ids that are absent from the date page: `#person` (hidden input), `#app_list`, `#applist`. That page has no `#s_date`, `#f_date`, `#back_button`, or `#next_button`. Its forward control has no id and the value `Следующий заявитель ▷`. `#person` is `type="hidden"`, so visibility of `#person` is not a useful signal. Visible `#app_list` or `#applist`, or both date fields no longer visible, means the date step moved on.

## Conventions

`AGENTS.md` is not at the repo root. Binding rules for this app:

- One concern per file. Related helpers share one `*.utils.ts`. No `enum`. No `function` declarations. Explicit return types. No new `*.spec.ts` or `*.test.ts`.
- Prove behavior by starting the service and calling the HTTP API.
- `apps/italy-workflow/package.json` `lint` is `node -e "process.exit(0)"`. `build` is `nest build`. `start:dev` loads `.env` if present.

## Product decisions already made

The 2026-11-27 request answers the explorer’s open questions: both exits that reach the date fields continue into this step; `advanced` means the date-step **Далее** moved the form forward; dates are the fixed visible value `31.12.1900` and are not request fields; if the live widget cannot be clicked to year 1900, stop and record the year range. Do not type the date in that case.

## Out of scope confirmed

No change to `apps/api`, `apps/web`, `apps/workflow-worker`, `packages/*`, migrations, RabbitMQ, auth, billing, root `package.json`, `pnpm-workspace.yaml`, or Docker Compose.
