# IVMS-TASK-001 — Scaffold Nest app, config, health

| Field | Value |
|-------|-------|
| id | `IVMS-TASK-001` |
| title | Scaffold `@vises/italy-vms-start-form` with env config and health |
| owner_layer | `apps/italy-vms-start-form` |
| depends_on | none |
| status | done |
| sensitive_paths | Do not edit `apps/api/**`, `apps/web/**`, `apps/workflow-worker/**`, `packages/**`, root `package.json`, `pnpm-workspace.yaml`, `docker-compose*.yml`, `turbo.json`. `pnpm-lock.yaml` may change. |

## acceptance_criteria

- Package name `@vises/italy-vms-start-form` at `apps/italy-vms-start-form`.
- `start:dev` loads `.env` via `node --env-file-if-exists=.env` and runs Nest in watch mode. It is not added to the root `dev` regex.
- Boot fails when `ITALY_VMS_FORM_URL` is missing or not an absolute http(s) URL.
- `.env.example` sets `PORT=8102` and `ITALY_VMS_FORM_URL=https://italyvms.com/autoform/` and mentions `npx patchright install chrome`. The TypeScript navigation target is the env value, not a string literal of that URL.
- `GET /api/health` returns 200 `{ "ok": true }` when the service is running with `.env` copied from the example.
- `pnpm --filter @vises/italy-vms-start-form run lint` and `run build` exit 0.
- No `*.spec.ts` or `*.test.ts`. No Patchright import in this task (the dependency may be declared in `package.json` so task 002 does not reinstall, or task 002 may add it). Prefer declaring `patchright` in this task’s `package.json` so the lockfile is ready, without importing it.

## verification_commands

```bash
pnpm install
pnpm --filter @vises/italy-vms-start-form run lint
pnpm --filter @vises/italy-vms-start-form run build
```

Copy `.env.example` to `.env` (gitignored). Start `pnpm --filter @vises/italy-vms-start-form run start:dev`. Call:

```bash
curl -s -D - http://127.0.0.1:8102/api/health
```

Record the status line and body. Stop is not required if task 002 will reuse the process; do not leave a second listener on 8102.

## Rules the implementer must follow

- File separation: types in `*.types.ts`, constants not needed in this task, validate function in `*.utils.ts`, module and controller in their own files. No `helpers.ts`. No `index.ts`.
- TypeScript: no `enum`, no `function` keyword, explicit return types, no `any`, no `as any`, no `as unknown as`, no `!`.
- `main.ts` bootstrap is `const bootstrap = async (): Promise<void> => { ... }`.
- Match Nest app style used in `apps/workflow-worker/src/main.ts`: single quotes, semicolons, 2-space indent.
- `lint` script is `node -e "process.exit(0)"` (same as the other Nest apps). `build` is `nest build`.
- Dependencies: Nest 12 (`@nestjs/common`, `core`, `config`, `platform-express`), `class-validator`, `class-transformer`, `reflect-metadata`, `rxjs`, `zod`, `patchright` `^1.64.2`. Dev: `@nestjs/cli` and `@nestjs/schematics` `^12.0.11`, `typescript` `^6.0.3`, `@types/node`, `@types/express`. No Jest. `engines.node` is `>=24`.
- Do not copy Winston, TypeORM, RabbitMQ, or the worker’s large env schema.
- Config: Zod schema in `italy-vms-env.schema.ts` (schema value only). `ItalyVmsEnv` type in `italy-vms-env.types.ts` (`PORT` number, `ITALY_VMS_FORM_URL` string, `ITALY_VMS_HEADED` boolean). `validateItalyVmsEnv` in `validate-italy-vms-env.util.ts` returns `ItalyVmsEnv`. `ITALY_VMS_HEADED` defaults to false when unset or not `true`.
- `ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env', validate: validateItalyVmsEnv })`.
- `ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true })`.
- Global prefix `api`. Listen `config PORT` or 8102 on `0.0.0.0`.
- Health controller mirrors the worker: `@Controller()` `@Get('health')` returns `{ ok: true }` with an explicit return type.
- `nest-cli.json` and tsconfig match `apps/workflow-worker` (`commonjs`, `ES2021`, decorators, `strictNullChecks`, `noImplicitAny`, `outDir` `./dist`). Do not add `"types": ["jest"]`.

## IMPLEMENTATION AGENT PROMPT

Create the new Nest app described above and nothing else. Do not create the start-form module in this task. Do not modify `apps/api`. After build, start the service and record `GET /api/health`.
