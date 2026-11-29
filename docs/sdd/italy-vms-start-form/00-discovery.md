# Discovery — italy-vms-start-form

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-start-form` |
| Explorer | `14dca607-ecf2-4594-91b7-7eb0b6f11fcc` |
| Mode | Read-only evidence. No code changes were proposed for implementation by the explorer. |
| Date | 2026-11-26 |

## Scope inspected

- `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.gitignore`, `.prettierrc`
- `apps/api` and `apps/workflow-worker` bootstrap, config, health, package manifests
- Patchright launch sites and portal-fill input helpers under `apps/workflow-worker`
- `.cursor/rules/file-separation.mdc`, `nestjs-structure.mdc`, `typescript-conventions.mdc`, `local-api-verification.mdc`
- `site_materials/italyvms/site_routes.md`, `site_materials/italyvms/start_form/first_step_start.html`
- `packages/contracts`, `packages/config`, `packages/database`, `packages/domain-bls`
- Compose files (service list only)

## Findings

1. **A new `apps/*` package is already a workspace member.** `pnpm-workspace.yaml` lists `apps/*` and `packages/*`. Root `package.json` repeats the same workspaces. No workspace registration edit is required.

2. **Root `dev` will not start the new app.** Root script is `pnpm run "/^dev:(api|worker|web)$/"`. A package runs on its own with `pnpm --filter <name> run start:dev`. Turbo already defines `start:dev` (`cache: false`, `persistent: true`) but root `dev` does not call Turbo.

3. **Closest HTTP bootstrap is the workflow worker, minus its domain modules.** `apps/workflow-worker/src/main.ts` creates the Nest app, sets global prefix `api`, and listens on `PORT` / `WORKER_PORT` / `8101`. Health is `GET /api/health` → `{ ok: true }` (`health.controller.ts`). The API process adds `ValidationPipe({ whitelist, transform, forbidNonWhitelisted })` and listens on fixed `8100` (`apps/api/src/main.ts`). The new app must not import the worker’s database, RabbitMQ, logger, or BLS modules.

4. **Env loading in the existing Nest apps is heavier than this feature needs.** Both apps import a `bootstrap-env` side effect and validate a large Zod schema (Postgres, JWT, RabbitMQ, portal URLs). Example files are `.env.dev.example` plus a gitignored `.env.dev`. Root `.gitignore` ignores `.env`, `.env.dev`, `.env.local`, and `.env.*.local`. The product request for this feature asks for the form URL in the new service `.env` and a committed `.env.example`.

5. **Patchright is a workflow-worker dependency only.** `apps/workflow-worker/package.json` has `"patchright": "^1.64.2"`. Runtime load is `await import('patchright')` inside fill methods, cast to hand-written types in `patchright-surface.types.ts`. Launch options used by portal fill: `headless: !options.headed`, `channel: 'chrome'`, `timeout: 60_000`. Launch failures tell the operator to run ``npx patchright install chrome``.

6. **Do not copy existing value-entry helpers.** There is no `selectOption` call in the repo. There is no helper that click-then-keyboards a native `<select>` so the page’s own `onchange` runs. Text entry uses `locator.fill` (`set-text-field.util.ts`, login/email/OTP helpers, `browser-mail.adapter.ts`). Native selects are committed inside `page.evaluate` by setting `selectedIndex` and dispatching `change` (`set-dropdown-field.util.ts`). Checkboxes are clicked inside `page.evaluate` (`set-edit-member-checkbox-field.util.ts`). Those are the forbidden patterns for this feature.

7. **Rules.** File separation applies to every `.ts` file in `apps/*`: types in `*.types.ts` / `*.dto.ts`, constants in `*.constants.ts`, related helpers together in `*.utils.ts`, one Nest building block per file, barrels only re-export. `nestjs-structure.mdc` globs `apps/api/src/**/*.ts` but describes the layout this product request requires for the new app: `src/modules/<feature>/` and `src/shared/` only, plus bootstrap files at `src/`. `typescript-conventions.mdc` forbids `enum`, `function` declarations, omitted return types, `any`, `as any`, `as unknown as`, and non-null `!`. `local-api-verification.mdc` forbids new `*.spec.ts` / `*.test.ts` files; prove behavior by calling the running HTTP API. Nest apps’ `lint` script is `node -e "process.exit(0)"` (no ESLint config in the repo). Web uses oxlint. Root `pnpm lint` is `turbo run lint`.

8. **No Italy VMS application code exists.** Searches for `italyvms`, `italy-vms`, and `autoform` hit only `site_materials/italyvms/`.

9. **Shared packages stay untouched.** `@vises/contracts`, `@vises/config`, `@vises/database`, `@vises/domain-bls`. None describe Italy VMS. A service that does not call `apps/api` does not need a contracts change.

10. **Compose and Dockerfiles do not list a future app.** `docker-compose.yml` services are db, rabbitmq, api (`8100`), workflow-worker (`8101`), web (`8090`). Starting via `pnpm --filter` does not require editing them. Node at the root is `>=24`. Package manager is `pnpm@12.16.1`. Nest apps pin TypeScript `6.0.3` and Nest `12`.

## Italy form facts (fixture)

Source HTML is a saved page. The live site is the target. Public URL in `site_routes.md` is `https://italyvms.com/autoform/`.

| Control | Fixture fact |
|---------|----------------|
| Form | `method="POST"` `name="dataform"` |
| `#center` | `onchange="update_visas()"`. Options: `0` `--- выберите ---`, `1` `Москва (Толмачевский)`, `27` `Архангельск`, `11` `Санкт-Петербург` |
| `#vtype` | Empty `<select>`. Options are not in the HTML |
| `#num_of_person` | `onkeyup="datelink_show()"` |
| `#email` | Text input |
| `#emailcheck` | Title says type by hand. `keydown` blocks Ctrl+V (key code 86). `contextmenu` calls `preventDefault` |
| `#pers_info` | Checkbox |
| `#mobil_info` | Checkbox |
| `#next_button` | `type="button"` value `Далее ▷`, `onclick="go_button('forward')"` |

`go_button('forward')` returns when `check_all_inputs_errors() > 0`. Otherwise it sets `#action` and calls `document.dataform.submit()`.

`update_visas` hides `#vtype`, ensures spinner `#tmp_vtype_img` (`/vcs/static/images/autoform_wait.gif`), clears options, `$.get('/vcs/get_vtypes.htm', { center })` as XML, appends `<option value="{id}">` with title text, shows `#vtype`. The only visa-type id written in the fixture is `99` (`Nomadi digitali`) appended when center value is `11`. Do not hardcode it. Read live options after the center change.

`check_all_inputs_errors` stops at the first error. `show_error_tip` writes `#last_error_return` and shows a poshytip. Empty select value `0` and empty inputs produce `Поле "[name]" не заполнено`. The fixture’s `check_input` has no `disclaimer` branch, so `#pers_info` may not raise a tip even though the field is in the check list. There is no email-equality check in that function.

## Contracts / migrations / events

None. No TypeORM migration, RabbitMQ message, auth, or billing change.

## Open questions

Closed by the 2026-11-26 product request (not left open):

- The run includes center, visa type, applicant count, both email fields, both checkboxes, and `#next_button`. Stop on the next page.
- Match the caller’s center and visa type by visible label or by option value. Read visa types from the live page after `update_visas`.
- New app under `apps/`. Do not fold into `apps/api` or `apps/workflow-worker`. Do not modify `apps/api`.
- Form URL comes from the new service environment. Lazy-load Patchright. Click and type only. No spec files. Do not add the app to the root `dev` regex. Headless Chromium is acceptable.

Package directory, listen port, and the exact env var name were not named in the request. They are recorded as DEC-001…DEC-003 in the spec so planning can proceed. They do not change product behavior.

## Artifact suggestion

`docs/sdd/italy-vms-start-form/00-discovery.md`

## Unknowns that block planning

None. Live visa-type ids are intentionally unknown until a center is selected on the live page.
