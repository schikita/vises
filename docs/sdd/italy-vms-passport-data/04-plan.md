# Plan — italy-vms-passport-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Status | **READY FOR IMPLEMENTATION**. The 2026-11-27 product request approved the spec and told the orchestrator not to stop before implementation, architecture review, and code review. |
| Date | 2026-11-27 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED** by the product request) |
| Architecture | [`01-target-architecture.md`](./01-target-architecture.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer [589edecc-ed08-4484-b773-7256c730c728](589edecc-ed08-4484-b773-7256c730c728) named the module, the fixtures, the missing passport payload, and the text/select helpers. Unresolved product unknowns: none. The product request decided the click rules, the caller-supplied email, and the stop after passport **Далее**.

## 1. Goal and acceptance

Extend the existing start-form run so that, after trip-date **Далее** leaves the date fields, the driver clicks «Следующий заявитель» once, fills the passport step from `passport` on the body, clicks `#next_button` once, and stops.

Measurable: AC-01…AC-08. The live POST is required evidence. Lint and build do not replace it. If the trip-date step does not advance, record that blocker and do not change `fillItalyVmsTripDate`. If the passport datepicker does not open, AC-06 is the result. Do not type the three passport dates to force AC-05.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Request DTO, driver continuation, passport fill helper |
| `apps/api` | No |
| `apps/web` | No |
| `apps/workflow-worker` | No |
| `packages/*` | No |
| Root `package.json`, Compose, workspace | No |

No migration. No RabbitMQ. No new env var. No new route. The request gains `passport`. The meaning of `advanced` changes as DEC-014. That change is approved by the 2026-11-27 product request. No in-repo caller depends on the old meaning.

## 3. File map

- `apps/italy-workflow/src/modules/start-form/dto/start-form-passport-date.dto.ts` (new)
- `apps/italy-workflow/src/modules/start-form/dto/start-form-passport.dto.ts` (new)
- `apps/italy-workflow/src/modules/start-form/dto/start-form-request.dto.ts`
- `apps/italy-workflow/src/modules/start-form/types/start-form-passport.types.ts` (new)
- `apps/italy-workflow/src/modules/start-form/types/start-form-result.types.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-input.utils.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-passport.utils.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-browser.utils.ts`
- `apps/italy-workflow/src/modules/start-form/start-form.service.ts`

Do not add a barrel `index.ts`. Do not add a Nest module. Do not split one helper per file. Do not change the controller, `StartFormModule`, the Patchright surface, or `italy-vms-trip-dates.utils.ts`.

Why one task: the DTO, the mismatch guard, and the driver branch are one user-visible behavior on one endpoint. A DTO-only task cannot fill the live form. The fill helper without the driver never runs.

## 4. DAG

```
IVPD-TASK-001 passport data on the existing start-form
```

No parallel work. The only owner is `apps/italy-workflow` module `src/modules/start-form`.

## 5. Backend notes

- DI unchanged. `StartFormService.startForm` adds `passport` to the object it already passes. Copy the fields in that object literal. Do not log them.
- `StartFormPassportDateDto` validates `day` 1–31, `month` 1–12, `year` 1900–2100 with `@Type(() => Number)` and `@IsInt`. `StartFormPassportDto` nests three date objects with `@ValidateNested` and `@Type`. `gender` is `@IsIn(['male', 'female'])`. Optional `otherCitizenship` and `patronymicRu` are `@IsOptional` `@IsString`. Optional `childInParentPassport` is `@IsOptional` `@IsBoolean` without `@Type(() => Boolean)`. Required strings use `@IsString` and `@IsNotEmpty`.
- `ItalyVmsStartFormInput` gains `passport: ItalyVmsPassportInput`. `ItalyVmsSelectField` gains `'citizenship' | 'otherCitizenship' | 'issuedBy'`.
- `isItalyVmsOptionMismatch` accepts the new field names. `mismatchMessage` returns a new constant per field. Citizenship must not fall through to the visa-type sentence.
- Selectors to add, with Cyrillic ids as `\u0441`: citizenship, other citizenship, the `.ms-parent` sibling, `button.ms-choice`, `.ms-drop` checkboxes, the select-all data-name, text field ids, `#no_rumname`, `#gender1`, `#gender2`, `#ischild`, `#ui-datepicker-div`, `select.ui-datepicker-year`, `select.ui-datepicker-month`, `.ui-datepicker-title`, `img.ui-datepicker-trigger`, the day cell attributes, `#mobile_order_top > input`, and the not-found messages. Month labels, English then Russian, in calendar order, live in the selectors constants file as data.
- Timeouts: `ITALY_VMS_APPLICANTS_LIST_TIMEOUT_MS`, `ITALY_VMS_PASSPORT_FORM_TIMEOUT_MS`, `ITALY_VMS_PASSPORT_ADVANCE_TIMEOUT_MS`, each `20_000`.
- Driver change in `runItalyVmsStartForm` only at the successful trip-date return. When `waitForItalyVmsTripDatesAdvanced` is false, return `advanced: false` as today. When it is true, log `phase=applicants-list-next`, wait for the «Следующий заявитель» input, click it once, wait for `#rulname`, call one passport fill function, and then either return `advanced: false` without `#next_button` or click `clickNextButton` once and wait for DEC-014.
- `fillItalyVmsPassport` in `italy-vms-passport.utils.ts` performs section 3 of the spec in order and returns the three date `inputValue` strings. Date clicks are a function in that same file, called three times. The other-citizenship click is a function in that same file. Both are straight loops over locators, not a registry.
- Other citizenship: `page.locator(select + ' + .ms-parent')`, click `button.ms-choice`, loop `.ms-drop input[type="checkbox"]`, skip the select-all input, click the checkbox whose `value` equals the matched option, then `isChecked`. No ArrowUp fallback on that select.
- Date click: no `pressSequentially`. Throw `new Error` whose message starts with `Passport datepicker` when the popup or a year/month/day control is missing. Include the field id and, when read, `.ui-datepicker-title`. After a successful click sequence the driver compares `inputValue` to the zero-padded date.
- Moved-on wait polls `#rulname` hidden or `td.pr_current[title="Дополнительные данные"]` visible, same 250 ms poll style as `waitForItalyVmsTripDatesAdvanced`.
- Transaction boundary: none. One request, one browser, `finally` closes it.
- No entity, no queue, no retry of the passport submit.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| Trip-date step never leaves `#s_date` | DEC-005. Return `advanced: false`. Do not edit the date helper. Record the blocker in the task verification note |
| `#mobile_order_top > input` is Далее on the date page and the passport page | DEC-006. Require `Следующий заявитель` and `addapp` |
| Passport date inputs have no datepicker in the saved HTML | DEC-010. Click the input, then the trigger if it appears. If no popup, HTTP 500. Do not type |
| Year select was not visible on the trip-date popup | Click `.ui-datepicker-title` once, then the year select if it appears. Do not start a previous/next loop |
| Other citizenship is a hidden multiple widget | DEC-009. Click the visible checkbox. Leave it alone when the field is omitted |
| Option labels are English and uppercase | Existing case-insensitive label match. Sample body uses `THE RUSSIAN FEDERATION` |
| `advanced` used to mean the date step finished | DEC-014. No in-repo caller. Documented in the spec |
| Mismatch object for a new field becomes HTTP 500 | DEC-015. Update the type guard in the same task |
| PII in logs and errors | DEC-016 and REQ-008 |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

`GET http://127.0.0.1:8102/api/health`

`POST http://127.0.0.1:8102/api/italy-vms/start-form` without `passport` → 400.

`POST` with the spec section 5.1 body → record status and body under AC-08 redaction.

If Chrome or the live site is unavailable, record the environment blocker. Do not add a spec or test file.

## 9. Human checkpoint

The request contract and the meaning of `advanced` change. The 2026-11-27 product request is the approval. No migration is included.
