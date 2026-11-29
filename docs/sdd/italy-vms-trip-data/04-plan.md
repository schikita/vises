# Plan — italy-vms-trip-data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Status | **READY FOR IMPLEMENTATION**. The 2026-11-28 product request approved the DECs and told the orchestrator the context gate is sufficient. |
| Date | 2026-11-28 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED** by the product request) |
| Architecture | [`01-target-architecture.md`](./01-target-architecture.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer [d2eba9fb-41b3-4bfb-aaa5-44ff88296da0](d2eba9fb-41b3-4bfb-aaa5-44ff88296da0) named the module, the fixture, the orchestration end after employer, the missing trip-data selectors, and the separation from `#s_date`/`#f_date`. Unresolved product unknowns: none. The product request locked DEC-001…DEC-011.

## 1. Goal and acceptance

Extend the existing start-form run so that, after employer fill, the driver clicks `#next_button` once, waits for «Данные о поездке», fills the step from `tripData` on the body, clicks `#next_button` once, and stops before «Проживание».

Measurable: AC-01…AC-08. The live POST is required evidence. Lint and build do not replace it. If mail.tm blocks earlier steps, record that blocker (same class of blocker as the passport pack). Do not edit `italy-vms-trip-dates.utils.ts`.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-workflow` (`@vises/italy-vms-start-form`) | Request DTO, driver continuation, trip-data fill helper |
| `apps/api` | No |
| `apps/web` | No |
| `apps/workflow-worker` | No |
| `packages/*` | No |
| Root `package.json`, Compose, workspace | No |

No migration. No RabbitMQ. No new env var. No new route. The request gains `tripData`. The meaning of `advanced` changes as DEC-007. That change is approved by the 2026-11-28 product request. No in-repo caller depends on the old meaning.

## 3. File map

- `apps/italy-workflow/src/modules/start-form/dto/start-form-trip-data.dto.ts` (new)
- `apps/italy-workflow/src/modules/start-form/dto/start-form-request.dto.ts`
- `apps/italy-workflow/src/modules/start-form/types/start-form-trip-data.types.ts` (new)
- `apps/italy-workflow/src/modules/start-form/types/start-form-result.types.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-workflow/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-input.utils.ts`
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-trip-data.utils.ts` (new)
- `apps/italy-workflow/src/modules/start-form/utils/italy-vms-browser.utils.ts`
- `apps/italy-workflow/src/modules/start-form/start-form.service.ts`

Do not add a barrel `index.ts`. Do not add a Nest module. Do not split one helper per file. Do not change the controller, `StartFormModule`, the Patchright surface, or `italy-vms-trip-dates.utils.ts`. Do not duplicate `StartFormPassportDateDto`.

Why one task: the DTO, the mismatch guard, and the driver branch are one user-visible behavior on one endpoint. A DTO-only task cannot fill the live form. The fill helper without the driver never runs.

## 4. DAG

```
IVTD-TASK-001 trip data on the existing start-form
```

No parallel work. The only owner is `apps/italy-workflow` module `src/modules/start-form`.

## 5. Backend notes

- DI unchanged. `StartFormService.startForm` adds `tripData` to the object it already passes. Copy the fields in that object literal. Do not log them.
- `StartFormTripDataDto` validates `firstEntryCountry` with `@IsString` `@IsNotEmpty`; `visaEntries` with `@IsIn([0, 1, 2])` and `@Type(() => Number)` `@IsInt`; `tripStart` / `tripEnd` with `@ValidateNested` `@Type(() => StartFormPassportDateDto)`; `fingerprintsLastFiveYears` with `@IsBoolean`; `kinshipDegree` with `@IsIn([0, 1, 2, 3, 4])` and `@Type(() => Number)` `@IsInt`.
- `ItalyVmsStartFormInput` gains `tripData: ItalyVmsTripDataInput`. `ItalyVmsSelectField` gains `'firstEntryCountry' | 'visaEntries'`.
- `isItalyVmsOptionMismatch` accepts the new field names. `mismatchMessage` returns a new constant per field. First-entry country must not fall through to the visa-type sentence.
- Selectors to add: `#nulla`, `#visanum`, `#apps_date`, `#appf_date`, `#fingers1`, `#fingers2`, `#femrel1`…`#femrel5`, `td.pr_current[title="Данные о поездке"]`, `td.pr_current[title="Проживание"]`, and the not-found / step messages.
- Timeouts: `ITALY_VMS_TRIP_DATA_FORM_TIMEOUT_MS`, `ITALY_VMS_TRIP_DATA_ADVANCE_TIMEOUT_MS`, each `20_000`. Poll stays `ITALY_VMS_POLL_INTERVAL_MS` (`250`).
- Driver change in `runItalyVmsStartForm` only at the successful employer return. After `fillItalyVmsEmployer`, log `phase=employer-next`, click `clickNextButton` once, wait for the trip-data form, log `phase=trip-data-start`, call one fill function, and then either return `advanced: false` without `#next_button` or click `clickNextButton` once and wait for DEC-007.
- `fillItalyVmsTripData` in `italy-vms-trip-data.utils.ts` performs section 3 of the spec in order and returns whether both dates match (or the actual `inputValue` strings for validation errors). Date correction types `DDMMYYYY` then Escape; it does not call `fillItalyVmsTripDate`.
- Moved-on wait polls `#nulla` hidden or `td.pr_current[title="Проживание"]` visible, same 250 ms poll style as `waitForItalyVmsPassportAdvanced`.
- Transaction boundary: none. One request, one browser, `finally` closes it.
- No entity, no queue, no retry of the trip-data submit.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| mail.tm blocks before trip data | Record environment blocker; same as passport pack. Do not invent a test file |
| `#apps_date` / `#appf_date` confused with `#s_date` / `#f_date` | DEC-005. Distinct selectors. Do not edit trip-dates utils |
| Dates already correct on the live page | DEC-005. Leave them; only type when wrong |
| Date correction still wrong | DEC-005. `advanced: false`, no next click |
| Option labels are English and uppercase | Existing case-insensitive label match. Sample body uses `ITALY` |
| `visaEntries` Russian labels | DEC-004. Match by option value `0`/`1`/`2` |
| `advanced` used to mean employer finished | DEC-007. No in-repo caller. Documented in the spec |
| Mismatch object for a new field becomes HTTP 500 | DEC-003. Update the type guard in the same task |
| PII in logs and errors | DEC-009 and REQ-008 |

## 8. Verification

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

`GET http://127.0.0.1:8102/api/health`

`POST http://127.0.0.1:8102/api/italy-vms/start-form` without `tripData` → 400.

`POST` with the spec section 5.1 body → record status and body under AC-08 redaction.

If Chrome, the live site, or mail.tm is unavailable, record the environment blocker. Do not add a spec or test file.

## 9. Human checkpoint

The request contract and the meaning of `advanced` change. The 2026-11-28 product request is the approval. No migration is included.
