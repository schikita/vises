# Tasks — italy-vms-applicant-outcome means / other-sponsor

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` (means extension) |
| Status | **IMPLEMENTED, LIVE BRANCH ENV-BLOCKED**. Architecture and code review OKAY. Means UI not reached: mail.tm `Mailbox address was not ready`. DTO 400 paths verified. |
| Date | 2026-11-28 |
| Spec | [`02-spec-means.md`](./02-spec-means.md) |
| Plan | [`04-plan-means.md`](./04-plan-means.md) |

## Execution order

| ID | Title | Owner | Depends | Status | Architecture | Code |
|----|-------|-------|---------|--------|--------------|------|
| [IVAO-MEANS-001](./tasks/IVAO-MEANS-001-means-follow-on.md) | Means / other-sponsor follow-on after paidBy | `apps/italy-workflow` `src/modules/start-form` | none | done | OKAY | OKAY |

## Verification

Ran 2026-11-28 against `apps/italy-workflow` on port 8102.

| Check | Result |
|-------|--------|
| `pnpm --filter @vises/italy-vms-start-form run lint` | exit 0 |
| `pnpm --filter @vises/italy-vms-start-form run build` | exit 0 (`nest build`) |
| `GET /api/health` | 200 `{"ok":true}` |
| `POST` `paidBy:applicant` without `means` | 400 `means should not be null or undefined` |
| `POST` `paidBy:invitingParty` without `sponsorMeans` | 400 `sponsorMeans should not be null or undefined` |
| `POST` `paidBy:otherSponsor` incomplete | 400 otherSponsorName + sponsorMeans required |
| `POST` full body `paidBy=applicant` `means=cash` | Validation OK; 500 `Mailbox address was not ready` — **env blocker before Applicant Outcome** |

Not parallel. One module owns the whole change.

## Hard constraints

- Follow `02-spec-means.md` FR/NFR/AC and `04-plan-means.md` file map.
- Do not create `*.spec.ts` or `*.test.ts`.
- Do not modify `apps/api`, `apps/web`, `packages/*`, root `package.json`, `pnpm-workspace.yaml`, Docker Compose, or `apps/italy-workflow/.env`.
- Do not rewrite unrelated passport/trip/residence steps.
- Do not log mailbox local-part, OTP, passport number, email, phone, names, or full `otherSponsorName`.
- No `enum`, no `function` keyword, explicit return types, no `any` / `as any` / `as unknown as` / `!`.
- File separation: types / dto / constants / utils in separate files; related helpers share one utils file.
- Straight-line flow; no registries or factories.
- Echo conventions: file-separation, simple-readable-flow, typescript-conventions, nestjs-structure, local-api-verification.
