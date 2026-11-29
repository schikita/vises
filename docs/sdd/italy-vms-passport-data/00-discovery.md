# Discovery — italy-vms-passport-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Date | 2026-11-27 |
| Explorer | [Italy passport step](589edecc-ed08-4484-b773-7256c730c728) |
| Status | Context sufficient for planning |

This file records evidence. It does not rewrite `docs/sdd/italy-vms-trip-dates/`.

## Where the run stops

`POST /api/italy-vms/start-form` is `StartFormController.startForm`. `StartFormService.startForm` passes `formUrl`, `visaCenter`, `visaType`, and `applicantCount` into `runItalyVmsStartForm`.

The date step is `fillItalyVmsTripDate` in `italy-vms-trip-dates.utils.ts`. It types `31121900` through `typeIntoField`, presses Escape, and reads `inputValue`. The driver clicks `#next_button` only when both fields equal `31.12.1900`. `waitForItalyVmsTripDatesAdvanced` then returns. Nothing after that click touches `#mobile_order_top`.

`docs/sdd/italy-vms-trip-dates/05-tasks.md` still records the first live datepicker attempt (HTTP 500, year select not visible, title `November 2026`) and says a second live POST is required. The source now types the date. This feature does not change that helper and does not reopen the 1900 previous/next design.

`#app_list` and `#applist` are already the “moved on” signals. Both ids are on the applicants-list fixture. A live page that matches that fixture satisfies `tripDatesMovedOn` and the run ends there.

## Applicants-list fixture

`site_materials/italyvms/applicators_list_4/layout.html` has one `#mobile_order_top`. Its only input has no id, `value="Следующий заявитель ▷"`, `onclick="go_button('addapp')"`. `#mobile_order_top > input` matches that input on this file.

Назад is the previous sibling `#mobile_order_bottom`, `value="◁ Назад"`, `onclick="go_button('back')"`. It is not inside `#mobile_order_top`.

On the trip-date fixture and the passport fixture, `#mobile_order_top` instead wraps `#next_button` (`value="Далее ▷"`). The applicants click must require the «Следующий заявитель» value and `addapp`. It must not use that selector for Далее.

## Passport fixture

`site_materials/italyvms/passport_data_5/layout.html`. Heading `Данные паспортов ( 1 / 1 )`. Progress cell `Данные паспорта` is `pr_current`. The next cell `Дополнительные данные` is `pr_future`. No later Italy fixture is saved.

`id="сitizenship"` (line 139) and `id="other_сitizenship"` (line 451) use U+0441 CYRILLIC SMALL LETTER ES. Latin `id="citizenship"` does not occur.

| Control | Fixture fact |
|---------|----------------|
| `#сitizenship` | Single `<select>`. Options are numeric `value` plus English label. Example: `value="70"` `THE RUSSIAN FEDERATION`. No Russian labels. |
| `#other_сitizenship` | `multiple` select with class `ms-offscreen`, then `.ms-parent` > `button.ms-choice` and `.ms-drop` (`display: none`). First option `value="1100"` `NO`. Rows are checkboxes. `[Select all]` is `data-name="selectAllother_сitizenship"`. |
| `#passwhere` | Same single-select shape as citizenship. Title asks for the issuing country. |
| `#rulname`, `#rufname`, `#rumname`, `#rupassnum`, `#lname`, `#fname`, `#home_city`, `#fulladdress`, `#appemail`, `#appphone` | Empty text inputs. |
| `#no_rumname`, `#ischild` | Checkboxes. No `checked` attribute. |
| `#gender1` / `#gender2` | Radios `value="1"` мужской and `value="2"` женский. No `checked`. |
| `#birthdate`, `#passdate`, `#passtill` | Text inputs, placeholder `__.__.____`, maxlength 10. No `hasDatepicker`, no trigger image, no `yearRange`, no script in the file. |
| `#next_button` | Inside `#mobile_order_top`, `onclick="go_button('forward')"`. `#back_button` is inside `#mobile_order_bottom`. |

The example cell `The Russian Federation` is not the option label `THE RUSSIAN FEDERATION`. The existing matcher already treats an exact value, an exact label, and a case-insensitive label as one match.

Trip-date inputs in `trip_dates_3/layout.html` do have `hasDatepicker` and `img.ui-datepicker-trigger`. Passport date inputs in the saved HTML do not. The product request still requires datepicker clicks and forbids typing those three dates.

## Data the run receives

`StartFormRequestDto` is `visaCenter`, `visaType`, `applicantCount`. `main.ts` uses `forbidNonWhitelisted: true`, so an unknown JSON property is HTTP 400.

`apps/italy-workflow` does not depend on `@vises/contracts` and does not import `apps/web`. `ClientPassportUpdateDto` and the portal form types use different names (`firstName`, `passportNumber`, `nationality`) and are not callers of this POST. A search of `apps/**/*.ts` for `italy-vms/start-form` hits only this module.

`applicantCount` is typed once into `#num_of_person`. It does not decide how many times to click «Следующий заявитель». The list fixture heading is `( 0 / 1 )`. The page text says further applicants are added after the first is filled.

## How text and selects are entered today

`typeIntoField` clicks, then `pressSequentially` with `ITALY_VMS_KEY_DELAY_MS` (40). The hand-written Patchright surface exposes `click`, `press`, `pressSequentially`, `inputValue`, `textContent`, `getAttribute`, `isChecked`, `isVisible`, `count`, `nth`, `locator`, `focus`. It does not expose `fill`, `selectOption`, or `evaluate`.

`readSelectOptions`, `matchSelectOption`, and `activateSelectOption` click a single select and its option, then ArrowUp/ArrowDown/Enter if `inputValue` is still wrong. `ItalyVmsSelectField` is only `'visaCenter' | 'visaType'`. `isItalyVmsOptionMismatch` rejects every other `field`. A thrown mismatch object that fails that guard is not an `Error`, so the service turns it into HTTP 500 `Italy VMS start form failed`.

No `.fill(`, `selectOption`, `evaluate(`, `waitForFunction`, or `insertText` appears under `apps/italy-workflow/src`.

## Result and logs

`ItalyVmsStartFormResult.advanced` is true only when `tripDatesMovedOn` is true. There is no step name. `mailboxAddress` is in the JSON. Logs today are phase names (`phase=mail-address-ready`, `phase=type-email`, `phase=type-otp`, `phase=trip-dates-next`, `phase=outcome`). They do not print the mailbox, the OTP, a passport number, or a user email.

## Risks confirmed absent

No auth, TypeORM, RabbitMQ, or billing in this module. No new route is required. The live form URL remains `ITALY_VMS_FORM_URL` (`https://italyvms.com/autoform/` in `.env.example`). Listen port in `.env.example` is 8102. Start script is `pnpm --filter @vises/italy-vms-start-form run start:dev`. Package `lint` is a no-op; `build` is `nest build`.
