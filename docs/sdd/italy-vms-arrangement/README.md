# Italy VMS start-form — Arrangement («Оформление»)

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-arrangement` |
| App | `apps/italy-workflow` (`@vises/italy-vms-start-form`) |
| Module | `src/modules/start-form` |
| Endpoint | `POST /api/italy-vms/start-form` |
| Prior pack | [`docs/sdd/italy-vms-applicant-outcome/`](../italy-vms-applicant-outcome/) (means) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |
| Status | DONE — architecture OKAY, code OKAY; live POST env-blocked at mail.tm |

**Flow:** after means, land on post-means applicants list → click «Оформить запись» (`tofinish`) → select matching person in `#visa_text` → Далее → «Данные для договора» (`advanced: true`).

**Note:** This pack supersedes means FR-9 handoff — means no longer waits for contract-data; Arrangement owns that marker as readiness. Overall HTTP `advanced: true` for the live endpoint is redefined by the follow-on pack [`italy-vms-contract-data`](../italy-vms-contract-data/) (fill `#info_*` → «Выбор даты записи»).
