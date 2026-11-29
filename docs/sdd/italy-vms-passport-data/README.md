# SDD — Italy VMS passport data

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-passport-data` |
| Status | **IMPLEMENTED, VERIFICATION BLOCKED**. The driver matches IVPD-TASK-001. Architecture review and code review are OKAY. The live passport step was not reached: the mailbox address was not ready. |
| Spec SoT | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Materials | `site_materials/italyvms/applicators_list_4/layout.html`, `site_materials/italyvms/passport_data_5/layout.html` |

## Purpose

On the same `POST /api/italy-vms/start-form` run, after trip-date **Далее** has left `#s_date` and `#f_date`, click «Следующий заявитель» once, fill the passport-data step from the request body, click `#next_button` once, and stop.

## Document map

| Doc | Role |
|-----|------|
| [`00-discovery.md`](./00-discovery.md) | Current driver, fixtures, and where applicant data is absent |
| [`01-target-architecture.md`](./01-target-architecture.md) | Same module, passport step after trip dates |
| [`02-spec.md`](./02-spec.md) | REQ/CON/DEC/AC |
| [`04-plan.md`](./04-plan.md) | File map, DAG, verification |
| [`05-tasks.md`](./05-tasks.md) | Task index |
| [`tasks/`](./tasks/) | Implementer prompt |

## Out of this feature

Pages after the passport step. The trip-date 1900 datepicker design. `apps/api`, `apps/web`, `apps/workflow-worker`, shared packages, Docker Compose, and the closed Italy VMS documents under `docs/sdd/italy-vms-start-form/`, `docs/sdd/italy-vms-email-otp/`, and `docs/sdd/italy-vms-trip-dates/`.
