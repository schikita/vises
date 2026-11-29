# SDD — Italy VMS start form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Status | **DONE** (2026-11-26). Plan review OKAY. Architecture OKAY. Code review OKAY. Live `POST` with center Москва (Толмачевский) and visa type Turismo returned HTTP 200 `advanced: true`. |
| Spec SoT | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Explorer | `14dca607-ecf2-4594-91b7-7eb0b6f11fcc` |
| Materials | `site_materials/italyvms/site_routes.md`, `site_materials/italyvms/start_form/first_step_start.html` |

## Purpose

New NestJS app that fills **only the first step** of the public Italy VMS booking form (`https://italyvms.com/autoform/`) with Patchright clicks and per-character typing. The caller supplies the visa center, visa type, applicant count, and email. `apps/api` is unchanged.

## Document map

| Doc | Role |
|-----|------|
| [`00-discovery.md`](./00-discovery.md) | Explorer evidence |
| [`01-target-architecture.md`](./01-target-architecture.md) | Process boundary and module layout |
| [`02-spec.md`](./02-spec.md) | REQ/CON/DEC/AC |
| [`04-plan.md`](./04-plan.md) | File map, DAG, verification |
| [`05-tasks.md`](./05-tasks.md) | Task index |
| [`tasks/`](./tasks/) | Implementer prompts |

## Out of this feature

Later Italy form pages, `apps/api`, `apps/web`, `apps/workflow-worker`, shared packages, database migrations, and RabbitMQ.
