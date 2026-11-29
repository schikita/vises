# Target architecture — italy-vms-passport-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Status | **APPROVED** with the spec |
| Spec | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |

## Process boundary

Same Nest process as the start-form, email-OTP, and trip-date work. No new app, no new module, no shared package, no new HTTP route.

| Boundary | Decision |
|----------|----------|
| Package | `@vises/italy-vms-start-form` |
| Path | `apps/italy-workflow` |
| Endpoint | Existing `POST /api/italy-vms/start-form` |
| Passport payload | Nested `passport` object on that same body. Not read from mail.tm, env, or `packages/contracts` |
| State | One HTTP request owns one browser and one context, then closes them |
| Pages | Unchanged: Italy form and `https://mail.tm/` in that context |
| Trip dates | Unchanged helper. This step runs only after that helper’s **Далее** has left `#s_date` / `#f_date` |
| Data stores | None. No TypeORM, no RabbitMQ, no auth |
| Callers | Any HTTP client. `apps/api` is not wired |

## Module layout

Stay inside `apps/italy-workflow/src/modules/start-form/`.

```
dto/start-form-passport-date.dto.ts          new; day, month, year
dto/start-form-passport.dto.ts               new; passport and contact fields
dto/start-form-request.dto.ts                adds nested passport
types/start-form-passport.types.ts           new; browser input shape
types/start-form-result.types.ts             passport on the input; wider select-field union
constants/start-form-selectors.constants.ts  Cyrillic ids, widget, datepicker, messages
constants/start-form-timing.constants.ts     applicants list and passport waits
utils/italy-vms-passport.utils.ts            new; one ordered fill, date clicks, other-citizenship click
utils/italy-vms-input.utils.ts               mismatch guard accepts the new select fields
utils/italy-vms-browser.utils.ts             after a successful trip-date advance, continue
start-form.service.ts                        pass passport through; do not log it
utils/italy-vms-trip-dates.utils.ts          unchanged
types/patchright-surface.types.ts            unchanged; still no fill, selectOption, evaluate
```

`StartFormModule`, the controller, and DI stay as they are. Passport helpers are not methods on the service.

## Runtime sequence

1. Launch, mail.tm, center, visa type, applicant count, the mail.tm address in `#email`, consent gates, OTP, and the trip-date step stay as they are.
2. If the trip-date step does not move off `#s_date` and `#f_date`, return `advanced: false` as today. Do not click «Следующий заявитель».
3. Wait until `#mobile_order_top > input` is visible, its `value` contains `Следующий заявитель`, and its `onclick` contains `addapp`. Click that input once. Do not click Назад. Do not click this selector when its value is Далее.
4. Wait until `#rulname` is visible.
5. Fill the passport form in the spec order from `input.passport`. Text uses `typeIntoField`. Single selects use `readSelectOptions`, `matchSelectOption`, and `activateSelectOption`. The other-citizenship widget is a separate click on `.ms-choice` and one `.ms-drop` checkbox. Dates are datepicker clicks. Gender and the two checkboxes are clicks.
6. If a date `inputValue` is not the expected `ДД.ММ.ГГГГ` text, do not click `#next_button`. Return `advanced: false`.
7. Otherwise click `#next_button` once via the existing `clickNextButton`.
8. `advanced` is true when `#rulname` is no longer visible, or when `td.pr_current[title="Дополнительные данные"]` is visible. Do not fill that next page.
9. `finally` closes the browser.

## What this architecture refuses

- A second route, a queue, a table, or an auth change.
- Editing `packages/*`, `apps/api`, `apps/web`, or `apps/workflow-worker`.
- Putting the mail.tm address into `#appemail`.
- `page.evaluate`, `fill`, `selectOption`, paste, or `insertText`.
- Typing `#birthdate`, `#passdate`, or `#passtill`.
- Prev/next month loops to reach a year. That remains the trip-date 1900 design and stays out of this step.
- Filling any page after passport **Далее**.
- Logging the mailbox, the OTP, the passport number, the user email, the phone, or the names.
