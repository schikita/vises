# Italy VMS start-form — Applicant Outcome (Расходы заявителя)

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` |
| App | `apps/italy-workflow` (`@vises/italy-vms-start-form`) |
| Module | `src/modules/start-form` |
| Endpoint | `POST /api/italy-vms/start-form` |
| Spec (MVP paidBy) | [`02-spec.md`](./02-spec.md) — historical |
| Spec (means / other-sponsor) | [`02-spec-means.md`](./02-spec-means.md) — current extension |
| Plan (MVP) | [`04-plan.md`](./04-plan.md) — historical |
| Plan (means) | [`04-plan-means.md`](./04-plan-means.md) — current |
| Tasks (MVP) | [`05-tasks.md`](./05-tasks.md) — historical |
| Tasks (means) | [`05-tasks-means.md`](./05-tasks-means.md) — current |
| Discovery (MVP) | [`00-discovery.md`](./00-discovery.md) |
| Discovery (means) | [`00-discovery-means.md`](./00-discovery-means.md) |

**MVP:** after residence, select who pays (`#mezziwhom1|2|3`) and click Далее.

**Means extension:** complete branch pages still under «Расходы» (applicant `#mezzi*`, other-sponsor `#mezziwhomother`, sponsor `#sponsor_mezzi*`), then reach «Данные для договора».
