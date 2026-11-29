# Discovery — italy-vms-applicant-outcome

| Field | Value |
|-------|-------|
| Date | 2026-11-28 |
| Confidence | high |
| Explorer | sdd-project-explorer |

## Current state

- Start-form automation lives in `apps/italy-workflow` module `StartFormModule`.
- Flow ends today after residence: wait host type → select → fill branch → next → wait for `expensesCurrent` (`td.pr_current[title="Расходы"]`) → return (`runItalyVmsStartForm` in `italy-vms-browser.utils.ts`).
- `ITALY_VMS_SELECTORS.expensesCurrent` exists; no `#mezziwhom*` selectors, timing, DTO, types, or utils for Applicant Outcome.
- Captured HTML: `site_materials/italyvms/applicant_outcome/applicant_outcome.html` — three radios only; next progress title «Данные для договора».
- No `packages/*` dependency; no TypeORM / RabbitMQ / auth / billing in this app.
- Public API: `POST /api/italy-vms/start-form` (global prefix `api`).

## Pattern to mirror

Residence and trip-data: selectors + timing constants, nested DTO on `StartFormRequestDto`, types, straight-line utils (wait → act → click next → wait advanced), service field mapping, browser orchestration phase logs.

Semantic radio unions preferred (`hostType`, `gender`) over DOM ids.

## Open risks (non-blocking for MVP)

1. Live site may reveal extra fields after `#mezziwhom2` / `#mezziwhom3` (not in capture).
2. Multi-applicant expenses loop unknown.
