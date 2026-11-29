# SDD — Italy VMS trip dates

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-trip-dates` |
| Status | **IN PROGRESS**. First live popup had no year select (`November 2026`, previous/next present). DEC-005 now clicks those links. Pending plan review cycle 2. |
| Spec SoT | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Materials | `site_materials/italyvms/trip_dates_3/layout.html`. `site_materials/italyvms/applicators_list_4/layout.html` is only a “moved on” signal. |

## Purpose

On the same `POST /api/italy-vms/start-form` run, after the form is on **Даты поездки**, click the datepicker until `#s_date` and `#f_date` each display `31.12.1900`, then click `#next_button` once.

## Document map

| Doc | Role |
|-----|------|
| [`00-discovery.md`](./00-discovery.md) | Current driver and the saved date page |
| [`01-target-architecture.md`](./01-target-architecture.md) | Same module, date step after OTP or after consents |
| [`02-spec.md`](./02-spec.md) | REQ/CON/DEC/AC |
| [`04-plan.md`](./04-plan.md) | File map, DAG, verification |
| [`05-tasks.md`](./05-tasks.md) | Task index |
| [`tasks/`](./tasks/) | Implementer prompt |

## Out of this feature

Applicants list, passport, and every later Italy page. `apps/api`, `apps/web`, `apps/workflow-worker`, shared packages, Docker Compose, and the closed `italy-vms-start-form` documents. `docs/sdd/italy-vms-email-otp/` stays historical.
