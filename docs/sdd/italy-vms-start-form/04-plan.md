# Plan — italy-vms-start-form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Status | **DONE** (2026-11-26) |
| Date | 2026-11-26 |
| Spec | [`02-spec.md`](./02-spec.md) (**APPROVED** by the implementation request) |
| Architecture | [`01-target-architecture.md`](./01-target-architecture.md) |
| Discovery | [`00-discovery.md`](./00-discovery.md) |
| Tasks | [`05-tasks.md`](./05-tasks.md) |

Context gate: sufficient. Explorer `14dca607-ecf2-4594-91b7-7eb0b6f11fcc` ran before this plan. Unresolved product unknowns: none. Package name, port, and env var name are DEC-001…DEC-003.

## 1. Goal and acceptance

Ship `@vises/italy-vms-start-form` so `POST /api/italy-vms/start-form` fills Italy VMS step 1 on the live form using Patchright clicks and typing, then reports whether `#next_button` is gone.

Measurable: AC-01…AC-07 in the spec. The live call (AC-04, AC-05) is required evidence. Lint and build do not replace it.

## 2. Affected packages

| Package | Change |
|---------|--------|
| `apps/italy-vms-start-form` | New Nest app |
| `pnpm-lock.yaml` | Updated by install |
| `apps/api` | No |
| `apps/web` | No |
| `apps/workflow-worker` | No (read as a pattern only) |
| `packages/*` | No |
| Root `package.json` | No (`dev` regex stays) |
| Docker Compose | No |

## 3. File map

Scaffold (IVMS-TASK-001):

- `apps/italy-vms-start-form/package.json`
- `apps/italy-vms-start-form/nest-cli.json`
- `apps/italy-vms-start-form/tsconfig.json`
- `apps/italy-vms-start-form/tsconfig.build.json`
- `apps/italy-vms-start-form/.env.example`
- `apps/italy-vms-start-form/src/main.ts`
- `apps/italy-vms-start-form/src/app.module.ts`
- `apps/italy-vms-start-form/src/modules/config/config.module.ts`
- `apps/italy-vms-start-form/src/modules/config/italy-vms-env.schema.ts`
- `apps/italy-vms-start-form/src/modules/config/italy-vms-env.types.ts`
- `apps/italy-vms-start-form/src/modules/config/validate-italy-vms-env.util.ts`
- `apps/italy-vms-start-form/src/modules/health/health.module.ts`
- `apps/italy-vms-start-form/src/modules/health/health.controller.ts`

Start form (IVMS-TASK-002):

- `apps/italy-vms-start-form/src/modules/start-form/start-form.module.ts`
- `apps/italy-vms-start-form/src/modules/start-form/start-form.controller.ts`
- `apps/italy-vms-start-form/src/modules/start-form/start-form.service.ts`
- `apps/italy-vms-start-form/src/modules/start-form/dto/start-form-request.dto.ts`
- `apps/italy-vms-start-form/src/modules/start-form/types/start-form-result.types.ts`
- `apps/italy-vms-start-form/src/modules/start-form/types/patchright-surface.types.ts`
- `apps/italy-vms-start-form/src/modules/start-form/constants/start-form-selectors.constants.ts`
- `apps/italy-vms-start-form/src/modules/start-form/constants/start-form-timing.constants.ts`
- `apps/italy-vms-start-form/src/modules/start-form/utils/italy-vms-browser.utils.ts`
- `apps/italy-vms-start-form/src/modules/start-form/utils/italy-vms-input.utils.ts`
- `apps/italy-vms-start-form/src/modules/start-form/utils/italy-vms-page.utils.ts`

`app.module.ts` gains `StartFormModule` in task 002.

Do not add `index.ts` barrels. Do not add Winston, TypeORM, or the worker env schema.

## 4. DAG

```
IVMS-TASK-001 scaffold, config, health
        └─► IVMS-TASK-002 start-form driver and HTTP
```

The tasks share `apps/italy-vms-start-form`. They are sequential. They are not parallel.

## 5. Backend notes

- Module DI: `AppModule` imports `AppConfigModule`, `HealthModule`, then `StartFormModule`. `StartFormService` injects `ConfigService`.
- No entity and no migration.
- No RabbitMQ.
- Transaction boundary: none. One request, one browser, `finally` closes it.
- Validation pipe matches the API app: `whitelist`, `transform`, `forbidNonWhitelisted`.
- `main.ts` uses a `const` arrow `bootstrap` with return type `Promise<void>`. Listen port comes from `ConfigService`, default 8102.
- Nest logger only. Log phase and selected option values. Do not log `email`.

## 6. Frontend

None.

## 7. Risks

| Risk | Handling |
|------|----------|
| Native `<select>` click does not fire `onchange` | Keyboard fallback in DEC-006. Fail if the value still did not change. |
| Visa types load asynchronously | REQ-006 wait. Mismatch returns the live list (422). |
| `#emailcheck` blocks paste | `pressSequentially` only |
| Headless Chrome missing | HTTP 500 text includes `npx patchright install chrome` |
| Live site down or blocked | Record the blocker. Do not add a spec file |
| `pers_info` disclaimer check in the fixture has no tip branch | Still click it. If the page stays on step 1, return whatever tip text exists |

## 8. Sensitive paths

Do not edit:

- `apps/api/**`
- `apps/web/**`
- `apps/workflow-worker/**`
- `packages/**`
- `package.json` (repo root)
- `pnpm-workspace.yaml`
- `docker-compose*.yml`
- `turbo.json`

## 9. Verification commands

```bash
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
pnpm --filter @vises/italy-vms-start-form run start:dev
```

HTTP calls are in the spec §8 and in IVMS-TASK-002. Record status codes and bodies.

## 10. Decisions needed from human

None before implementation. The product request approved the behavior. DEC-001…DEC-012 are the names chosen so the app can be built.
