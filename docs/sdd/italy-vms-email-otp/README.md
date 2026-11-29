# SDD — Italy VMS email OTP

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-email-otp` |
| Status | **BLOCKED** (2026-11-26). Code is reviewed OKAY. Live Turismo flow never shows `#check_email_code`; after three consent checkboxes the page is trip dates (`#s_date`, `#f_date`), which this feature does not fill. The date step is owned by `docs/sdd/italy-vms-trip-dates/`. |
| Spec SoT | [`02-spec.md`](./02-spec.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Materials | `site_materials/italyvms/check_email_2/check_email.html`, `site_materials/mail.tm/inbox.html`, live `https://mail.tm/` |

## Purpose

Extend the existing Italy VMS start-form automation so that, after the first **Далее**, the same Patchright context reads a mail.tm OTP and submits the email-verification step. The caller no longer supplies the email.

## Document map

| Doc | Role |
|-----|------|
| [`00-discovery.md`](./00-discovery.md) | Current module and live mail.tm controls |
| [`01-target-architecture.md`](./01-target-architecture.md) | Two pages, one context, same module |
| [`02-spec.md`](./02-spec.md) | REQ/CON/DEC/AC |
| [`04-plan.md`](./04-plan.md) | File map, DAG, verification |
| [`05-tasks.md`](./05-tasks.md) | Task index |
| [`tasks/`](./tasks/) | Implementer prompt |

## Out of this feature

Later Italy form pages, `apps/api`, `apps/web`, `apps/workflow-worker`, shared packages, and the closed `italy-vms-start-form` documents.
