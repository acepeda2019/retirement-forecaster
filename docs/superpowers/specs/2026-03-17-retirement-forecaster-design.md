# Retirement Forecaster — Design Spec

## Overview

A web-based retirement forecasting tool targeting people in their mid-20s who are just starting to understand investments. The app helps users project future earnings in retirement, understand when they should retire, and how much they'll have based on their inputs. It combines an educational, gamified experience with a powerful sensitivity analysis engine.

**Platform:** Client-side SPA (React + Vite), responsive for mobile. No backend. Deploy as a static site.

**Audience:** Young adults (~mid-20s) new to investing. Tone is informative, educational, and motivating — not intimidating.

**Future considerations (out of scope for v1):** Account connectivity (e.g., Plaid), Social Security estimates, user accounts with persistence.

## User Flow

The app is a guided, chapter-based experience with 5 stages:

1. **Your Basics** — Enter age, target retirement age, income, expected salary growth rate
2. **Your Investments** — Current savings, monthly contribution, expected growth rate, inflation rate
3. **Your Retirement** — Monthly spending in retirement, how long you want your money to last
4. **Your Dashboard** — The main output: portfolio growth chart, contribution breakdown, narrative timeline, and retirement runway visualization
5. **Sensitivity Lab** — Sliders to tweak any variable in real-time, save/name scenarios, compare them side-by-side

Users progress through chapters 1-3 as an onboarding flow with educational tooltips. Once complete, they land on the Dashboard and can freely switch between Dashboard and Sensitivity Lab. Users can go back and edit inputs anytime.

## Inputs

| Input | Chapter | Type | Min | Max | Default | Step | Notes |
|---|---|---|---|---|---|---|---|
| Current age | Your Basics | integer | 18 | 80 | 25 | 1 | Required |
| Target retirement age | Your Basics | integer | current age + 1 | 80 | 65 | 1 | Must be greater than current age |
| Annual income | Your Basics | currency | $0 | $1,000,000 | $50,000 | $1,000 | Used to contextualize contributions |
| Expected salary growth rate | Your Basics | percentage | 0% | 10% | 3% | 0.5% | Models increasing contributions over time |
| Current savings/investments | Your Investments | currency | $0 | $10,000,000 | $0 | $1,000 | |
| Monthly contribution | Your Investments | currency | $0 | $10,000 | $500 | $50 | Fixed dollar amount that grows by salary growth rate each year (see Contribution Growth) |
| Expected annual growth rate | Your Investments | percentage | 0% | 15% | 7% | 0.5% | With explanation of historical averages |
| Expected inflation rate | Your Investments | percentage | 0% | 10% | 3% | 0.5% | With explanation |
| Monthly spending in retirement | Your Retirement | currency | $500 | $50,000 | $3,000 | $100 | In today's dollars |
| Desired end age | Your Retirement | integer | retirement age + 1 | 110 | 95 | 1 | "How long should your money last?" |

### Contribution Growth Model

Monthly contribution grows as a fixed dollar amount adjusted by the salary growth rate each year:
`yearContribution = monthlyContribution * 12 * (1 + salaryGrowthRate) ^ yearsSinceStart`

This models the pattern of increasing retirement contributions as income rises. Annual income is used only for contextual display (e.g., "You're saving 12% of your income") — it does not drive the calculation.

## Core Calculation Engine

A pure TypeScript module, fully decoupled from the UI.

### Accumulation Phase (now → retirement)

- Year-by-year portfolio projection using **end-of-year contributions** (the standard convention matching how most payroll contributions work): `balance = balance * (1 + growthRate) + annualContribution`
- Annual contribution increases by salary growth rate each year (see Contribution Growth Model above)
- All values computed in both nominal and **real (today's) dollars** adjusted for inflation
- **Default display: real (today's) dollars** — more meaningful for the target audience. A global toggle in the Dashboard header allows switching to nominal dollars. This toggle applies to all charts across Dashboard and Sensitivity Lab. It is a UI preference, not saved with scenarios.

### Drawdown Phase (retirement → end)

- Monthly iteration: `balance = balance * (1 + drawdownRate/12) - monthlySpending`
- **Drawdown growth rate:** `accumulation growth rate × 0.6` (e.g., 7% accumulation → 4.2% drawdown), reflecting a more conservative post-retirement allocation. Displayed to the user as a derived value with an explanation tooltip.
- **Retirement spending increases with inflation:** each year of retirement, monthly spending is adjusted: `monthlySpending = baseMonthlySpending * (1 + inflationRate) ^ yearsInRetirement`. This ensures projections reflect real purchasing power needs.
- Calculates the **age when money runs out** (balance ≤ 0) — the key output metric
- If money outlasts the desired end age, show as a success

### Sensitivity Analysis

- Runs the engine across a range of values for any variable
- Scenario comparison: stores input sets as JSON objects, runs each through the engine, returns parallel result arrays for charting
- Engine is stateless — pure functions, inputs in, projections out

## Dashboard & Visualizations

Four panels, each telling part of the story:

### 1. Portfolio Growth Chart (primary)

- Line chart: portfolio value from current age to end of life
- Visual marker at retirement age — line changes color/style at accumulation → drawdown transition
- Shaded area under curve: green while growing, amber/red as it depletes
- Hover tooltips showing value at any age

### 2. Contribution Breakdown

- Donut or stacked bar chart showing "your contributions" vs "investment growth"
- Animated fill to demonstrate the power of compound interest
- This is the "wow moment" for beginners

### 3. Narrative Timeline

- Text blocks woven between/alongside charts
- Milestone messages: "At 30, you'll have $X... By 45, your investments will have earned more than you contributed... At retirement, you'll have $Y"
- Milestone celebrations with subtle animations at $100K, $500K, $1M thresholds

### 4. Retirement Runway

- Horizontal bar/timeline showing how many years money lasts in retirement
- Clear "safe" vs "danger" zones
- Shows projected end age vs desired lifespan

All charts responsive and touch-friendly. Educational tooltips on each panel.

## Sensitivity Lab

### Slider Explorer

- Sliders for: retirement age, monthly contribution, growth rate, salary growth, retirement spending
- Dragging any slider instantly updates a live chart
- Impact labels: e.g., "Retiring 2 years earlier costs you $87K"
- Color-coded feedback: green for improvements, red for worse outcomes

### Scenario Snapshots

- "Save This Scenario" button captures current slider positions as a named scenario
- Stored in `localStorage` under the key namespace `retirement-forecaster:scenarios` as a JSON array of input sets. Persists across page refreshes and browser sessions. Falls back gracefully if localStorage is unavailable (e.g., private browsing) — scenarios work for the session but aren't persisted.
- Up to 5 scenarios for comparison

### Comparison View

- Overlapping line charts — each scenario as a different colored line on same axes
- Comparison table: retirement age, total saved at retirement, years money lasts, monthly withdrawal amount (the user's specified retirement spending for that scenario)
- Highlights best/worst scenarios per metric

### Guided Prompts

- Pre-built questions for users who don't know where to start:
  - "What if I retire 5 years earlier?"
  - "What if I increase contributions by $200/mo?"
  - "What if the market only returns 5%?"
- Clicking a prompt adjusts sliders **relative to the original onboarding inputs** (the baseline), not the current slider position. E.g., "Retire 5 years earlier" sets retirement age to `baseline retirement age - 5`. This ensures prompts produce consistent, predictable results regardless of current slider state.

## Educational Layer & Gamification

### Concept Tooltips

- "?" icons next to every financial term
- Plain-English explanations with simple examples
- E.g., "Compound interest means your earnings earn earnings. If you invest $1,000 and earn 7%, next year you earn 7% on $1,070, not just $1,000."

### Progress System

- Progress bar across top during onboarding (chapters 1-3)
- Completion badges: "Portfolio Planner", "Scenario Explorer", "Sensitivity Pro"
- Unlocked by actions: completing onboarding, saving first scenario, comparing 3+ scenarios

### Milestone Moments

- Celebratory animations when projections cross $100K, $500K, $1M
- Messages: "Your future self just became a millionaire"
- Success message when money outlasts age 90+

### "Did You Know?" Nudges

- Contextual tips based on user behavior
- E.g., after setting low contribution: "Increasing your contribution by just $50/month could add $X to your retirement"
- Shown sparingly (max 1-2 per session), dismissible

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | Component-based UI |
| TypeScript | Type safety |
| Vite | Dev server and build |
| Tailwind CSS | Utility-first styling, responsive design |
| Framer Motion | Animations, transitions, milestone celebrations |
| Recharts | Charts (line, donut, bar) |
| Zustand | Lightweight state management for scenarios/inputs |
| React Router | Hash-based routing (`/#/onboarding/1`, `/#/dashboard`, `/#/lab`) for bookmarkable views and browser back-button support. Hash mode works on static hosts without server config. |
| Vitest | Unit testing (engine) and component testing |

## Project Structure

```
src/
  engine/           # Pure calculation functions (no UI dependencies)
    projections.ts  # Accumulation + drawdown math
    sensitivity.ts  # Multi-run scenario analysis
    types.ts        # Input/output type definitions
  components/
    onboarding/     # Chapters 1-3: input forms with education
    dashboard/      # Portfolio chart, breakdown, narrative, runway
    sensitivity/    # Slider explorer, scenario manager, comparison
    shared/         # Tooltip, progress bar, milestone animations
  store/            # Zustand stores for user inputs, scenarios
  utils/            # Formatters (currency, percentages), constants
  App.tsx           # Router and layout
  main.tsx          # Entry point
```

## Key Design Principles

- **Engine decoupled from UI** — testable with plain unit tests
- **Components small and focused** — one panel per component
- **State flows one direction** — inputs → engine → chart data → components
- **Education is opt-in** — present when wanted, invisible when not
- **Gamification is motivational, not childish** — celebrates real financial milestones
- **Mobile-first responsive** — works great on phones, better on desktop
- **No backend** — everything runs in the browser, zero hosting cost
- **Accessible** — keyboard-operable sliders, ARIA labels on chart elements, color never the sole indicator of meaning (always paired with icons or text labels)
- **US locale** — currency formatted as USD, percentages with US decimal separators. Internationalization is out of scope for v1.

## Edge Cases & Empty States

- **$0 savings + $0 contribution:** Dashboard shows a gentle prompt: "Add a monthly contribution to see your retirement projection" rather than an empty chart
- **Money runs out before desired end age:** Retirement Runway shows the gap clearly in red with a message: "Your money would run out at age X — that's Y years short. Try adjusting your plan in the Sensitivity Lab."
- **Very low retirement balance relative to spending:** If projected balance at retirement would sustain less than 5 years of spending, show a warning: "At this rate, your savings would only last Y years in retirement. Try adjusting your plan in the Sensitivity Lab."
- **Contribution exceeds income:** Allowed (user may have other income sources) but show an informational note: "Your monthly contribution is more than your stated income — make sure this reflects your full picture"
