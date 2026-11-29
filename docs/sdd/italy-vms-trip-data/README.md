# SDD — Italy VMS trip data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-data` |
| Status | **IMPLEMENTED, VERIFICATION BLOCKED**. The driver matches IVTD-TASK-001. Architecture review and code review are OKAY. The live trip-data step was not reached: the mailbox address was not ready. |
| Spec SoT | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Materials | `site_materials/italyvms/trip_data_6/trip_data.html` |

## Purpose

On the same `POST /api/italy-vms/start-form` run, after employer fill on «Дополнительные данные», click `#next_button` once, wait for «Данные о поездке», fill the trip-data step from the request body, click `#next_button` once, and stop before «Проживание».

## Document map

| Doc | Role |
|-----|------|
| [`00-discovery.md`](./00-discovery.md) | Current driver end, fixture, and where trip data is absent |
| [`01-target-architecture.md`](./01-target-architecture.md) | Same module, trip-data step after employer |
| [`02-spec.md`](./02-spec.md) | REQ/CON/DEC/AC |
| [`04-plan.md`](./04-plan.md) | File map, DAG, verification |
| [`05-tasks.md`](./05-tasks.md) | Task index |
| [`tasks/`](./tasks/) | Implementer prompt |

## Out of this feature

Filling «Проживание» or any later Italy page. Changing `italy-vms-trip-dates.utils.ts` or the early `#s_date`/`#f_date` 1900 design. `apps/api`, `apps/web`, `apps/workflow-worker`, shared packages, Docker Compose, and the closed Italy VMS documents under `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, `docs/sdd/italy-vms-trip-dates/`, and `docs/sdd/italy-vms-passport-data/`.
