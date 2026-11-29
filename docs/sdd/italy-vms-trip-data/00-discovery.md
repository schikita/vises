# Discovery — italy-vms-trip-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Date | 2026-11-28 |
| Explorer | [Italy trip-data step](d2eba9fb-41b3-4bfb-aaa5-44ff88296da0) |
| Status | Context sufficient for planning |

This file records evidence. It does not rewrite `docs/sdd/italy-vms-passport-data/` or `docs/sdd/italy-vms-trip-dates/`.

## Where the run stops

`POST /api/italy-vms/start-form` is `StartFormController.startForm`. `StartFormService.startForm` passes `formUrl`, `visaCenter`, `visaType`, `applicantCount`, and `passport` into `runItalyVmsStartForm`.

After passport **Далее** advances, the driver fills occupation (`#workdataText`) and employer fields from `input.passport`, then returns:

```ts
return toStartFormResult(page, input, …, true, []);
```

There is **no** `#next_button` click after employer fill. The run never waits for «Данные о поездке» and never fills `#nulla`, `#visanum`, `#apps_date`, `#appf_date`, `#fingers*`, or `#femrel*`.

`italy-vms-trip-dates.utils.ts` still owns only `#s_date` and `#f_date` (early «Даты поездки» step with typed `31121900`). This feature must not edit that helper and must not reopen the 1900 datepicker design.

## Trip-data fixture

`site_materials/italyvms/trip_data_6/trip_data.html`. Heading `Данные о поездке ( 1 / 1 )`. Progress: `Дополнительные данные` is `pr_past`; `Данные о поездке` is `pr_current`; next cell `Проживание` is `pr_future`.

| Control | Fixture fact |
|---------|----------------|
| `#nulla` | Single `<select>`. Options are numeric `value` plus English label. Example: `value="133"` `ITALY`. First option `value="0"` `--- выберите ---`. |
| `#visanum` | Single `<select>`. Options `value="2"` многократного / `value="1"` двукратного / `value="0"` однократного. Default selected is `2`. |
| `#apps_date`, `#appf_date` | Text inputs with `hasDatepicker`, placeholder `__.__.____`, maxlength 10, title requires `ДД.ММ.ГГГГ`. Fixture values `07.01.2027` / `26.01.2027`. Sibling `img.ui-datepicker-trigger`. **Not** `#s_date` / `#f_date`. |
| `#fingers1` / `#fingers2` | Radios `value="0"` нет and `value="1"` да. `#fingers1` is checked in the fixture. |
| `#femrel1`…`#femrel5` | Radios `value="0"`…`"4"` (нет / супруг / ребёнок / иные близкие родственники / иждивенец). `#femrel1` is checked. |
| `#next_button` | Inside `#mobile_order_top`, `onclick="go_button('forward')"`. `#back_button` is inside `#mobile_order_bottom`. |

A search of `apps/italy-workflow` for `nulla`, `visanum`, `apps_date`, `appf_date`, `fingers`, `femrel`, and `tripData` returns no matches. Selectors for those controls are absent from `start-form-selectors.constants.ts`. `nextButton: '#next_button'` already exists.

## Data the run receives

`StartFormRequestDto` is `visaCenter`, `visaType`, `applicantCount`, and required nested `passport` (including `occupation` and optional employer fields). There is no `tripData`. `main.ts` uses `forbidNonWhitelisted: true`, so an unknown JSON property is HTTP 400 until it is declared on the DTO.

`apps/italy-workflow` does not depend on `@vises/contracts` and does not import `apps/web` or `apps/api`. Trip-data types belong only in this app, mirroring the passport nested-DTO pattern.

## How text and selects are entered today

`typeIntoField` clicks, then `pressSequentially` with `ITALY_VMS_KEY_DELAY_MS` (40). Early trip dates type digit keys then press Escape. Passport dates use datepicker clicks. Single selects use `readSelectOptions`, `matchSelectOption`, and `activateSelectOption`. `ItalyVmsSelectField` is `'visaCenter' | 'visaType' | 'citizenship' | 'otherCitizenship' | 'issuedBy'`. Radios (gender) are direct `locator.click` on mapped ids.

The hand-written Patchright surface does not expose `fill`, `selectOption`, or `evaluate`.

## Result and logs

`ItalyVmsStartFormResult.advanced` is currently true after a successful employer fill. There is no trip-data phase. Existing phase logs include `phase=employer-start`, `phase=employer-end`, and earlier passport / trip-date phases. They do not print the mailbox, the OTP, a passport number, or a user email.

## Risks confirmed absent

No auth, TypeORM, RabbitMQ, or billing in this module. No new route is required. The live form URL remains `ITALY_VMS_FORM_URL` (`https://italyvms.com/autoform/` in `.env.example`). Listen port in `.env.example` is 8102. Start script is `pnpm --filter @vises/italy-vms-start-form run start:dev`. Package `lint` is a no-op; `build` is `nest build`.

## SDD pack mirror

Sibling pack `docs/sdd/italy-vms-passport-data/` uses: `README.md`, `00-discovery.md`, `01-target-architecture.md`, `02-spec.md`, `04-plan.md`, `05-tasks.md`, `tasks/IVPD-TASK-001-passport-data.md`. This pack mirrors those file names under `docs/sdd/italy-vms-trip-data/`.
