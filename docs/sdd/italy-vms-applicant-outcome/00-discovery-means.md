# Discovery — Applicant Outcome means / other-sponsor follow-on

| Field | Value |
|-------|-------|
| Feature id | `italy-vms-applicant-outcome` (means extension) |
| Date | 2026-11-28 |
| Prior pack | [`00-discovery.md`](./00-discovery.md), [`02-spec.md`](./02-spec.md) (MVP paidBy only) |
| Confidence | high for DOM shapes; medium for invitingParty/otherSponsor routing (no live JS) |

## Problem

MVP selects `paidBy` (`#mezziwhom1|2|3`), clicks Далее, and waits for «Данные для договора». Captured HTML shows the flow **stays on «Расходы»** and shows branch pages. Contract-data is reached only after means (and optional other-sponsor name) + Далее.

## HTML SoT (all under `site_materials/italyvms/applicant_outcome/`)

| File | Heading | Key DOM | Progress |
|------|---------|---------|----------|
| `applicant_outcome.html` | paid-by radios | `#mezziwhom1\|2\|3` | «Расходы» current |
| `applicant_means.html` | «Средства заявителя» | `#mezzi1`…`#mezzi6` | «Расходы» current |
| `other_sponsor.html` | «Уточните спонсора» | `#mezziwhomother` (required text) | «Расходы» current |
| `sponsor_means.html` | «Средства спонсора» | `#sponsor_mezzi1`…`#sponsor_mezzi5` | «Расходы» current |

### Applicant means labels → proposed API values

| DOM | Label | API value |
|-----|-------|-----------|
| `#mezzi1` | Наличные деньги | `cash` |
| `#mezzi2` | Дорожные чеки | `travelersChecks` |
| `#mezzi3` | Кредитная карточка | `creditCard` |
| `#mezzi4` | Предоплачено место проживания | `prepaidLodging` |
| `#mezzi5` | Предоплаченный транспорт | `prepaidTransport` |
| `#mezzi6` | Иные | `other` |

### Sponsor means labels → proposed API values

| DOM | Label | API value |
|-----|-------|-----------|
| `#sponsor_mezzi1` | Наличные деньги | `cash` |
| `#sponsor_mezzi2` | Оплачиваются все расходы | `allExpenses` |
| `#sponsor_mezzi3` | Оплачивается транспорт | `transport` |
| `#sponsor_mezzi4` | Оплачивается место проживания | `lodging` |
| `#sponsor_mezzi5` | Иные | `other` |

Do **not** unify applicant and sponsor means into one enum — checkbox sets and labels differ.

## Routing decisions (locked for this extension)

User wording said invitingParty and applicant both use `#mezzi*`. HTML SoT disagrees for inviting/sponsor paths. Product request prefers HTML SoT.

| `paidBy` | After paidBy + Далее | Then |
|----------|----------------------|------|
| `applicant` | Applicant means `#mezzi*` | Далее → «Данные для договора» |
| `invitingParty` | Sponsor means `#sponsor_mezzi*` | Далее → «Данные для договора» |
| `otherSponsor` | Other-sponsor text `#mezziwhomother` | Далее → sponsor means `#sponsor_mezzi*` → Далее → «Данные для договора» |

**Assumption documented:** after `otherSponsor` name, means page is sponsor means (`#sponsor_mezzi*`), not applicant `#mezzi*`. Naming/title («Средства спонсора») favor this; no routing JS in captures. Risk if live site differs.

## Current code (must extend, not rewrite)

- `utils/italy-vms-applicant-outcome.utils.ts` — paidBy select + wait for `contractDataCurrent` (too early)
- `utils/italy-vms-browser.utils.ts` — phases after residence (~632–666)
- `dto/start-form-applicant-outcome.dto.ts` — `paidBy` only
- Types, selectors, timing, `start-form.service.ts` mapping

Residence pattern for ValidateIf: `dto/start-form-residence.dto.ts` (`invitation` / `hotel`).

## Out of scope (unchanged)

- Multi-applicant expenses loop
- Steps after «Данные для договора»
- `packages/*`, migrations, events, auth, frontend
- Multi-select means (MVP: exactly one checkbox)

## Open risk (non-blocking)

Live site may route invitingParty or post–otherSponsor means differently than assumed. Spec records the assumption; failure surfaces as `advanced: false`.
