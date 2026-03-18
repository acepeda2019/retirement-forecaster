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

| Input | Chapter | Notes |
|---|---|---|
| Current age | Your Basics | |
| Target retirement age | Your Basics | |
| Annual income | Your Basics | Used to contextualize contributions |
| Expected salary growth rate | Your Basics | Models increasing contributions over time |
| Current savings/investments | Your Investments | |
| Monthly contribution | Your Investments | |
| Expected annual growth rate | Your Investments | Default ~7% with explanation |
| Expected inflation rate | Your Investments | Default ~3% with explanation |
| Monthly spending in retirement | Your Retirement | In today's dollars |
| Desired retirement duration | Your Retirement | Or "how long should money last" (e.g., to age 90, 95, 100) |

## Core Calculation Engine

A pure TypeScript module, fully decoupled from the UI.

### Accumulation Phase (now → retirement)

- Year-by-year portfolio projection: `balance = (balance + annualContribution) * (1 + growthRate)`
- Annual contribution increases by salary growth rate each year
- All values computed in both nominal and **real (today's) dollars** adjusted for inflation

### Drawdown Phase (retirement → end)

- Monthly withdrawals at specified retirement spending
- Remaining balance continues to grow at a configurable (typically more conservative) rate
- Calculates the **age when money runs out** — the key output metric
- If money outlasts the target age, show as a success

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
- Stored in browser memory (session-level, no backend)
- Up to 5 scenarios for comparison

### Comparison View

- Overlapping line charts — each scenario as a different colored line on same axes
- Comparison table: retirement age, total saved, years money lasts, monthly retirement income
- Highlights best/worst scenarios per metric

### Guided Prompts

- Pre-built questions for users who don't know where to start:
  - "What if I retire 5 years earlier?"
  - "What if I increase contributions by $200/mo?"
  - "What if the market only returns 5%?"
- Clicking a prompt auto-adjusts sliders and shows the result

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
