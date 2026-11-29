# Italy VMS start-form — Contract data («Данные для договора»)

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-contract-data` |
| App | `apps/italy-workflow` (`@vises/italy-vms-start-form`) |
| Module | `src/modules/start-form` |
| Endpoint | `POST /api/italy-vms/start-form` |
| Prior pack | [`docs/sdd/italy-vms-arrangement/`](../italy-vms-arrangement/) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Spec | [`02-spec.md`](./02-spec.md) |
| Plan | [`04-plan.md`](./04-plan.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |
| Status | DONE — architecture OKAY, code OKAY; live POST env-blocked at mail.tm |

**Flow:** after Arrangement lands on «Данные для договора», fill `#info_*` fields from existing `passport` DTO → Далее once → `advanced: true` only when «Выбор даты записи» is `pr_current`.

**Contrast:** Earlier pack [`italy-vms-passport-data`](../italy-vms-passport-data/) fills foreign-passport `#rupassnum` / `#passdate` / `#passwhere` / `#fulladdress`. This pack uses **only** `#info_passnum`, `#info_passdate`, `#info_rupasswhere`, `#info_address`.

**Note:** Arrangement still waits on `contractDataCurrent` as readiness; this pack owns fill + next and redefines overall HTTP `advanced`.
