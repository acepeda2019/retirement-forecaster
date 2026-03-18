# Retirement Forecaster

A web-based retirement planning tool that helps young adults understand their financial future through interactive projections, sensitivity analysis, and educational content.

![Dashboard](docs/screenshots/04-dashboard.png)

## Features

### Guided Onboarding

Walk through three simple chapters to set up your retirement plan:

| Your Basics | Your Investments | Your Retirement |
|---|---|---|
| ![Basics](docs/screenshots/01-onboarding-basics.png) | ![Investments](docs/screenshots/02-onboarding-investments.png) | ![Retirement](docs/screenshots/03-onboarding-retirement.png) |

1. **Your Basics** - Age, retirement age, income, salary growth
2. **Your Investments** - Current savings, monthly contributions, growth rate, inflation
3. **Your Retirement** - Monthly spending needs, desired retirement duration

### Interactive Dashboard

![Dashboard](docs/screenshots/04-dashboard.png)

- **Portfolio Growth Chart** - Visualize your wealth from now through retirement with an accumulation-to-drawdown transition
- **Contribution Breakdown** - See how much is your money vs. investment growth (the compound interest "wow" moment)
- **Retirement Runway** - A clear bar showing how many years your money lasts
- **Your Story** - A narrative timeline with milestone celebrations ($100K, $500K, $1M)

### Sensitivity Lab

![Sensitivity Lab](docs/screenshots/05-sensitivity-lab.png)

- **Real-time Sliders** - Adjust retirement age, contributions, growth rate, and spending to see instant impact
- **Guided Prompts** - Pre-built "what if" questions like "What if I retire 5 years earlier?"
- **Scenario Comparison** - Save up to 5 named scenarios and compare them with overlapping charts and a side-by-side table
- **Impact Labels** - See exactly how each change affects your retirement balance

![Scenario Comparison](docs/screenshots/06-sensitivity-comparison.png)

### Educational Layer
- **Concept Tooltips** - Plain-English explanations for every financial term
- **"Did You Know?" Nudges** - Contextual tips based on your inputs
- **Milestone Celebrations** - Animated toasts when your projections cross $100K, $500K, or $1M
- **Completion Badges** - Portfolio Planner, Scenario Explorer, Sensitivity Pro

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npx vitest run

# Build for production
npm run build
```

Open http://localhost:5173 in your browser.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | Component-based UI |
| TypeScript | Type safety |
| Vite | Dev server and production builds |
| Tailwind CSS | Utility-first styling |
| Recharts | Charts (line, area, pie) |
| Framer Motion | Animations and transitions |
| Zustand | Lightweight state management |
| React Router | Hash-based routing for static hosting |
| Vitest | Unit testing |

## Project Structure

```
src/
  engine/             # Pure calculation functions (no UI dependencies)
    projections.ts    # Accumulation + drawdown math
    sensitivity.ts    # Multi-scenario runner
    types.ts          # Type definitions, defaults, validation ranges
  components/
    onboarding/       # 3-chapter input flow
    dashboard/        # Portfolio chart, breakdown, narrative, runway
    sensitivity/      # Slider explorer, scenarios, comparison
    shared/           # Tooltips, progress bar, badges, milestones
  store/              # Zustand stores (inputs, scenarios, UI)
  utils/              # Currency/percentage formatters, constants
```

## How It Works

All calculations run client-side in the browser. No backend, no accounts, no data sent anywhere.

**Accumulation Phase** (now to retirement): Your portfolio grows each year by the expected return rate, plus your annual contributions which increase with salary growth.

**Drawdown Phase** (retirement onward): Your portfolio continues to grow at a conservative rate (60% of your pre-retirement rate) while monthly withdrawals are adjusted for inflation each year.

The app computes projections in both nominal and inflation-adjusted ("today's") dollars. Default display is today's dollars, with a toggle to switch.

## Deployment

The app builds to a static `dist/` folder and can be deployed to any static host:

```bash
npm run build
# Deploy the dist/ folder to Vercel, Netlify, GitHub Pages, etc.
```

Hash-based routing (`/#/dashboard`) works on static hosts without any server configuration.

## License

MIT
