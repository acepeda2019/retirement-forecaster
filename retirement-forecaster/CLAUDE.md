# Retirement Forecaster

## Project Overview

A client-side retirement forecasting app for young adults (~mid-20s) learning about investing. Built as a React SPA with no backend — all calculations run in the browser.

## Tech Stack

- React 18, TypeScript, Vite
- Tailwind CSS (via @tailwindcss/vite plugin)
- Recharts (charting), Framer Motion (animations)
- Zustand (state management), React Router (hash-based routing)
- Vitest (testing)

## Architecture

The app has a strict separation between the calculation engine and the UI:

- `src/engine/` — Pure TypeScript calculation functions. No React imports. Tested with Vitest.
  - `projections.ts` — Accumulation (end-of-year) and drawdown (monthly iteration) phases
  - `sensitivity.ts` — Runs multiple scenarios through the projection engine
  - `types.ts` — All type definitions, input defaults, and validation ranges
- `src/store/` — Zustand stores for inputs, scenarios (localStorage-backed), and UI state
- `src/components/` — React components organized by feature area
  - `onboarding/` — 3-chapter guided input flow
  - `dashboard/` — Portfolio chart, contribution breakdown, narrative timeline, retirement runway
  - `sensitivity/` — Slider explorer, scenario manager, comparison charts/table, guided prompts
  - `shared/` — Reusable components (sliders, tooltips, badges, milestone toasts, nudges)
- `src/utils/` — Formatters (US locale, USD) and constants

## Key Formulas

- Accumulation: `balance = balance * (1 + growthRate) + annualContribution`
- Contribution growth: `monthlyContribution * 12 * (1 + salaryGrowthRate) ^ yearsSinceStart`
- Drawdown (monthly): `balance = balance * (1 + drawdownRate/12) - inflationAdjustedSpending`
- Drawdown rate: `growthRate * 0.6`
- Inflation-adjusted spending: `monthlySpending * (1 + inflationRate) ^ yearsInRetirement`

## Commands

- `npm run dev` — Start dev server (http://localhost:5173)
- `npm run build` — Production build (tsc + vite build)
- `npx vitest run` — Run all tests
- `npx vitest run src/engine/projections.test.ts` — Run projection engine tests only

## Routing

Hash-based routes (works on static hosts without server config):
- `/#/onboarding/1` through `/#/onboarding/3` — Onboarding chapters
- `/#/dashboard` — Main dashboard
- `/#/lab` — Sensitivity Lab

## Data Persistence

- User inputs: Zustand in-memory (reset on refresh)
- Saved scenarios: `localStorage` under key `retirement-forecaster:scenarios`
- UI preferences (real/nominal toggle, badges, dismissed nudges): Zustand in-memory

## Conventions

- Engine functions are pure — inputs in, projections out. No side effects.
- All dollar values displayed in real (today's) dollars by default; toggle for nominal.
- US locale only (USD, en-US number formatting).
- Percentages stored as decimals internally (0.07 = 7%), displayed as percentages in UI.
