# Target architecture — italy-vms-start-form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Status | **DONE** |
| Spec | [`02-spec.md`](./02-spec.md) |

## Process boundary

One new NestJS process. It is not a module of `@vises/api` or `@vises/workflow-worker`.

| Boundary | Decision |
|----------|----------|
| Package | `@vises/italy-vms-start-form` |
| Path | `apps/italy-vms-start-form` |
| Listen | `PORT` from env, default `8102`, host `0.0.0.0`, global prefix `api` |
| State | None. One HTTP request owns one browser, then closes it |
| Data stores | None. No TypeORM, no RabbitMQ, no shared package |
| Upstream | Live `ITALY_VMS_FORM_URL` (documented value `https://italyvms.com/autoform/`) |
| Downstream callers | Any HTTP client. `apps/api` is not wired in this feature |

`8100` is the API listen port. `8101` is the worker port. `8102` avoids both.

## Module layout

```
apps/italy-vms-start-form/src/
  main.ts
  app.module.ts
  modules/config/          env schema, validate util, types, module
  modules/health/          GET /api/health
  modules/start-form/      controller, service, dto, types, constants, utils
```

No `src/controllers`, `src/services`, `src/utils`, or `src/common`. No `helpers.ts`. No barrel that declares symbols. Helpers used by more than one feature are not required; browser helpers stay inside `start-form` because only that feature launches Patchright.

Config is its own module because `main.ts` and the start-form service both read it. Health does not import start-form.

## Runtime sequence

1. Boot reads env through `ConfigModule`. Missing `ITALY_VMS_FORM_URL` fails boot. The URL is not a second hardcoded fallback in TypeScript.
2. `POST /api/italy-vms/start-form` validates the body, then the service calls a browser util.
3. The browser util is the only place that `await import('patchright')`. Import stays inside the function that launches, not at module top level.
4. The page driver clicks and types, then returns a result object. The controller returns that object. The service closes the browser in `finally`.
5. The process does not keep a browser between requests.

## What this architecture refuses

- Importing `apps/api` or `apps/workflow-worker` source.
- Copying portal-fill `fill` / `page.evaluate` value assignment.
- A queue, a database checkpoint, or a second form step.
- Adding this package’s script to the root `dev` regex.

## Deployment

Local start is `pnpm --filter @vises/italy-vms-start-form run start:dev`. Docker Compose is out of scope. The app is invisible to compose until a later change, and that change is not part of this feature.
