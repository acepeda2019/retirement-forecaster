# Retirement Forecaster Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-side retirement forecasting app with guided onboarding, interactive dashboard, and sensitivity analysis for young adults learning about investing.

**Architecture:** React SPA with a pure TypeScript calculation engine fully decoupled from the UI. Zustand manages state, React Router (hash mode) handles navigation. All computation runs client-side with no backend.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Zustand, React Router, Vitest

**Spec:** `docs/superpowers/specs/2026-03-17-retirement-forecaster-design.md`

---

## File Structure

```
retirement-forecaster/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── vitest.config.ts
├── src/
│   ├── main.tsx                          # React entry point
│   ├── App.tsx                           # Hash router setup, layout shell
│   ├── index.css                         # Tailwind directives, global styles
│   ├── engine/
│   │   ├── types.ts                      # Input/output type definitions, defaults, validation ranges
│   │   ├── projections.ts                # Accumulation + drawdown calculations
│   │   ├── projections.test.ts           # Unit tests for projection engine
│   │   ├── sensitivity.ts                # Multi-scenario runner
│   │   └── sensitivity.test.ts           # Unit tests for sensitivity engine
│   ├── store/
│   │   ├── useInputStore.ts              # Zustand store for user inputs (onboarding + baseline)
│   │   ├── useScenarioStore.ts           # Zustand store for saved scenarios (localStorage)
│   │   └── useUIStore.ts                 # UI preferences (real/nominal toggle, badges)
│   ├── utils/
│   │   ├── formatters.ts                 # Currency, percentage, age formatting (US locale)
│   │   └── constants.ts                  # Drawdown rate multiplier, milestone thresholds, badge definitions
│   ├── components/
│   │   ├── shared/
│   │   │   ├── ConceptTooltip.tsx         # "?" icon with plain-English explanation popover
│   │   │   ├── ProgressBar.tsx            # Onboarding progress indicator (chapters 1-3)
│   │   │   ├── MilestoneToast.tsx         # Celebratory animation for $100K/$500K/$1M
│   │   │   ├── SliderInput.tsx            # Reusable accessible slider with label, value, step
│   │   │   ├── CurrencyInput.tsx          # Currency input field with formatting
│   │   │   ├── Badge.tsx                  # Completion badge display
│   │   │   └── DidYouKnow.tsx             # Contextual "Did You Know?" nudge tips
│   │   ├── onboarding/
│   │   │   ├── OnboardingLayout.tsx       # Chapter shell with progress bar and navigation
│   │   │   ├── YourBasics.tsx             # Chapter 1: age, retirement age, income, salary growth
│   │   │   ├── YourInvestments.tsx        # Chapter 2: savings, contribution, growth, inflation
│   │   │   └── YourRetirement.tsx         # Chapter 3: monthly spending, desired end age
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.tsx          # Dashboard layout, real/nominal toggle, panels
│   │   │   ├── PortfolioGrowthChart.tsx   # Primary line chart: accumulation → drawdown
│   │   │   ├── ContributionBreakdown.tsx  # Donut chart: your money vs growth
│   │   │   ├── NarrativeTimeline.tsx      # Story text with milestone animations
│   │   │   └── RetirementRunway.tsx       # Horizontal bar showing years money lasts
│   │   └── sensitivity/
│   │       ├── SensitivityPage.tsx         # Sensitivity Lab layout
│   │       ├── SliderExplorer.tsx          # All sliders + live chart + impact labels
│   │       ├── ScenarioManager.tsx         # Save/name/delete scenarios
│   │       ├── ComparisonChart.tsx         # Overlapping line charts for scenarios
│   │       ├── ComparisonTable.tsx         # Side-by-side metrics table
│   │       └── GuidedPrompts.tsx           # Pre-built "what if" buttons
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `vitest.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: Initialize Vite project with React + TypeScript**

```bash
cd /Users/schnappi/dev/test
npm create vite@latest retirement-forecaster -- --template react-ts
cd retirement-forecaster
```

- [ ] **Step 2: Install dependencies**

```bash
npm install react-router-dom zustand recharts framer-motion
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Configure Tailwind**

Replace `src/index.css` with:

```css
@import "tailwindcss";
```

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- [ ] **Step 4: Configure Vitest**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
  },
})
```

- [ ] **Step 5: Set up App.tsx with hash router skeleton**

```typescript
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/:step" element={<div>Onboarding</div>} />
        <Route path="/dashboard" element={<div>Dashboard</div>} />
        <Route path="/lab" element={<div>Sensitivity Lab</div>} />
      </Routes>
    </HashRouter>
  )
}

export default App
```

- [ ] **Step 6: Verify app runs**

```bash
npm run dev
```

Expected: App loads at `http://localhost:5173`, redirects to `/#/onboarding/1`, shows "Onboarding" text.

- [ ] **Step 7: Verify tests run**

```bash
npx vitest run
```

Expected: Vitest runs with 0 tests (no test files yet), exits cleanly.

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: scaffold Vite + React + TypeScript project with Tailwind, Router, Zustand"
```

---

### Task 2: Engine Types & Constants

**Files:**
- Create: `src/engine/types.ts`, `src/utils/constants.ts`, `src/utils/formatters.ts`

- [ ] **Step 1: Define engine types**

Create `src/engine/types.ts`:

```typescript
export interface UserInputs {
  currentAge: number
  retirementAge: number
  annualIncome: number
  salaryGrowthRate: number // decimal, e.g. 0.03 for 3%
  currentSavings: number
  monthlyContribution: number
  growthRate: number // decimal, e.g. 0.07 for 7%
  inflationRate: number // decimal, e.g. 0.03 for 3%
  monthlySpendingInRetirement: number
  desiredEndAge: number
}

export interface YearProjection {
  age: number
  balanceNominal: number
  balanceReal: number
  totalContributions: number
  totalGrowth: number
  annualContribution: number
  phase: 'accumulation' | 'drawdown'
}

export interface ProjectionResult {
  projections: YearProjection[]
  retirementBalance: number
  totalContributions: number
  totalGrowth: number
  moneyRunsOutAge: number | null // null if money outlasts desiredEndAge
  yearsMoneyLasts: number
  drawdownRate: number
}

export interface ScenarioInput {
  id: string
  name: string
  inputs: UserInputs
}

export interface ScenarioResult {
  scenario: ScenarioInput
  result: ProjectionResult
}

export const INPUT_DEFAULTS: UserInputs = {
  currentAge: 25,
  retirementAge: 65,
  annualIncome: 50000,
  salaryGrowthRate: 0.03,
  currentSavings: 0,
  monthlyContribution: 500,
  growthRate: 0.07,
  inflationRate: 0.03,
  monthlySpendingInRetirement: 3000,
  desiredEndAge: 95,
}

export const INPUT_RANGES = {
  currentAge: { min: 18, max: 80, step: 1 },
  retirementAge: { min: 19, max: 80, step: 1 }, // dynamic: min = currentAge + 1
  annualIncome: { min: 0, max: 1000000, step: 1000 },
  salaryGrowthRate: { min: 0, max: 0.10, step: 0.005 },
  currentSavings: { min: 0, max: 10000000, step: 1000 },
  monthlyContribution: { min: 0, max: 10000, step: 50 },
  growthRate: { min: 0, max: 0.15, step: 0.005 },
  inflationRate: { min: 0, max: 0.10, step: 0.005 },
  monthlySpendingInRetirement: { min: 500, max: 50000, step: 100 },
  desiredEndAge: { min: 66, max: 110, step: 1 }, // dynamic: min = retirementAge + 1
} as const
```

- [ ] **Step 2: Create constants**

Create `src/utils/constants.ts`:

```typescript
export const DRAWDOWN_RATE_MULTIPLIER = 0.6

export const MILESTONE_THRESHOLDS = [100_000, 500_000, 1_000_000] as const

export const BADGE_DEFINITIONS = {
  portfolioPlanner: {
    id: 'portfolioPlanner',
    name: 'Portfolio Planner',
    description: 'Completed onboarding',
  },
  scenarioExplorer: {
    id: 'scenarioExplorer',
    name: 'Scenario Explorer',
    description: 'Saved your first scenario',
  },
  sensitivityPro: {
    id: 'sensitivityPro',
    name: 'Sensitivity Pro',
    description: 'Compared 3+ scenarios',
  },
} as const

export const MAX_SCENARIOS = 5

export const SCENARIO_STORAGE_KEY = 'retirement-forecaster:scenarios'
```

- [ ] **Step 3: Create formatters**

Create `src/utils/formatters.ts`:

```typescript
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatCurrencyCompact(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`
  }
  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`
  }
  return formatCurrency(value)
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function formatAge(age: number): string {
  return `Age ${age}`
}
```

- [ ] **Step 4: Commit**

```bash
git add src/engine/types.ts src/utils/constants.ts src/utils/formatters.ts
git commit -m "feat: add engine types, input defaults/ranges, constants, and formatters"
```

---

### Task 3: Projection Engine (TDD)

**Files:**
- Create: `src/engine/projections.ts`, `src/engine/projections.test.ts`

- [ ] **Step 1: Write failing tests for accumulation phase**

Create `src/engine/projections.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { calculateProjection } from './projections'
import { UserInputs, INPUT_DEFAULTS } from './types'

describe('calculateProjection', () => {
  const baseInputs: UserInputs = {
    ...INPUT_DEFAULTS,
    currentAge: 25,
    retirementAge: 65,
    currentSavings: 10000,
    monthlyContribution: 500,
    growthRate: 0.07,
    inflationRate: 0.03,
    salaryGrowthRate: 0.03,
    annualIncome: 50000,
    monthlySpendingInRetirement: 3000,
    desiredEndAge: 95,
  }

  describe('accumulation phase', () => {
    it('produces correct number of projection years', () => {
      const result = calculateProjection(baseInputs)
      // age 25 through age 95 = 71 data points (including start year)
      expect(result.projections.length).toBe(71)
    })

    it('first year starts with current savings', () => {
      const result = calculateProjection(baseInputs)
      expect(result.projections[0].age).toBe(25)
      expect(result.projections[0].balanceNominal).toBeCloseTo(16700, 0)
      // balance = 10000 * 1.07 + 6000 = 16700
    })

    it('marks accumulation years correctly', () => {
      const result = calculateProjection(baseInputs)
      const accumulationYears = result.projections.filter(p => p.phase === 'accumulation')
      expect(accumulationYears.length).toBe(40) // age 25-64
    })

    it('contributions grow by salary growth rate', () => {
      const result = calculateProjection(baseInputs)
      const year0 = result.projections[0]
      const year1 = result.projections[1]
      expect(year1.annualContribution).toBeCloseTo(
        year0.annualContribution * (1 + baseInputs.salaryGrowthRate),
        0
      )
    })

    it('tracks total contributions vs total growth', () => {
      const result = calculateProjection(baseInputs)
      expect(result.totalContributions).toBeGreaterThan(0)
      expect(result.totalGrowth).toBeGreaterThan(0)
      expect(result.retirementBalance).toBeCloseTo(
        result.totalContributions + result.totalGrowth + baseInputs.currentSavings * Math.pow(1 + baseInputs.growthRate, 40),
        -3 // within $1000 — compound rounding
      )
    })

    it('computes real (inflation-adjusted) balances', () => {
      const result = calculateProjection(baseInputs)
      const lastAccumulation = result.projections.find(p => p.age === 64)!
      expect(lastAccumulation.balanceReal).toBeLessThan(lastAccumulation.balanceNominal)
    })
  })

  describe('drawdown phase', () => {
    it('drawdown rate is 60% of growth rate', () => {
      const result = calculateProjection(baseInputs)
      expect(result.drawdownRate).toBeCloseTo(0.042) // 0.07 * 0.6
    })

    it('marks drawdown years correctly', () => {
      const result = calculateProjection(baseInputs)
      const drawdownYears = result.projections.filter(p => p.phase === 'drawdown')
      expect(drawdownYears.length).toBe(31) // age 65-95
    })

    it('balance decreases during drawdown', () => {
      const result = calculateProjection(baseInputs)
      const drawdownYears = result.projections.filter(p => p.phase === 'drawdown')
      const firstDrawdown = drawdownYears[0]
      const lastDrawdown = drawdownYears[drawdownYears.length - 1]
      expect(lastDrawdown.balanceNominal).toBeLessThan(firstDrawdown.balanceNominal)
    })

    it('returns moneyRunsOutAge when funds deplete before desiredEndAge', () => {
      const poorInputs: UserInputs = {
        ...baseInputs,
        currentSavings: 1000,
        monthlyContribution: 100,
        monthlySpendingInRetirement: 10000,
      }
      const result = calculateProjection(poorInputs)
      expect(result.moneyRunsOutAge).not.toBeNull()
      expect(result.moneyRunsOutAge!).toBeLessThan(poorInputs.desiredEndAge)
    })

    it('returns null moneyRunsOutAge when funds outlast desiredEndAge', () => {
      const richInputs: UserInputs = {
        ...baseInputs,
        currentSavings: 1000000,
        monthlyContribution: 5000,
        monthlySpendingInRetirement: 1000,
      }
      const result = calculateProjection(richInputs)
      expect(result.moneyRunsOutAge).toBeNull()
    })
  })

  describe('edge cases', () => {
    it('handles zero savings and zero contribution', () => {
      const zeroInputs: UserInputs = {
        ...baseInputs,
        currentSavings: 0,
        monthlyContribution: 0,
      }
      const result = calculateProjection(zeroInputs)
      expect(result.retirementBalance).toBe(0)
      expect(result.moneyRunsOutAge).toBe(zeroInputs.retirementAge)
    })

    it('handles zero growth rate', () => {
      const noGrowth: UserInputs = {
        ...baseInputs,
        growthRate: 0,
      }
      const result = calculateProjection(noGrowth)
      expect(result.projections[0].balanceNominal).toBe(
        noGrowth.currentSavings + noGrowth.monthlyContribution * 12
      )
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /Users/schnappi/dev/test/retirement-forecaster
npx vitest run src/engine/projections.test.ts
```

Expected: FAIL — `calculateProjection` not found.

- [ ] **Step 3: Implement the projection engine**

Create `src/engine/projections.ts`:

```typescript
import { UserInputs, ProjectionResult, YearProjection } from './types'
import { DRAWDOWN_RATE_MULTIPLIER } from '../utils/constants'

export function calculateProjection(inputs: UserInputs): ProjectionResult {
  const {
    currentAge,
    retirementAge,
    currentSavings,
    monthlyContribution,
    growthRate,
    inflationRate,
    salaryGrowthRate,
    monthlySpendingInRetirement,
    desiredEndAge,
  } = inputs

  const drawdownRate = growthRate * DRAWDOWN_RATE_MULTIPLIER
  const projections: YearProjection[] = []
  let balance = currentSavings
  let totalContributions = 0
  let totalGrowthAtRetirement = 0
  let moneyRunsOutAge: number | null = null

  // Accumulation phase: currentAge to retirementAge - 1
  for (let age = currentAge; age < retirementAge; age++) {
    const yearsSinceStart = age - currentAge
    const annualContribution = monthlyContribution * 12 * Math.pow(1 + salaryGrowthRate, yearsSinceStart)

    balance = balance * (1 + growthRate) + annualContribution
    totalContributions += annualContribution

    const inflationFactor = Math.pow(1 + inflationRate, yearsSinceStart + 1)

    projections.push({
      age,
      balanceNominal: balance,
      balanceReal: balance / inflationFactor,
      totalContributions,
      totalGrowth: balance - totalContributions - currentSavings,
      annualContribution,
      phase: 'accumulation',
    })
  }

  const retirementBalance = balance
  totalGrowthAtRetirement = balance - totalContributions - currentSavings

  // Drawdown phase: retirementAge to desiredEndAge
  for (let age = retirementAge; age <= desiredEndAge; age++) {
    const yearsInRetirement = age - retirementAge
    const adjustedMonthlySpending =
      monthlySpendingInRetirement * Math.pow(1 + inflationRate, yearsInRetirement)

    // Monthly iteration for this year
    for (let month = 0; month < 12; month++) {
      balance = balance * (1 + drawdownRate / 12) - adjustedMonthlySpending
      if (balance <= 0) {
        balance = 0
        if (moneyRunsOutAge === null) {
          moneyRunsOutAge = age
        }
        break
      }
    }

    const totalYears = age - currentAge + 1
    const inflationFactor = Math.pow(1 + inflationRate, totalYears)

    projections.push({
      age,
      balanceNominal: balance,
      balanceReal: balance / inflationFactor,
      totalContributions,
      totalGrowth: totalGrowthAtRetirement,
      annualContribution: 0,
      phase: 'drawdown',
    })

    if (balance <= 0 && moneyRunsOutAge !== null) {
      // Fill remaining years with zero
      for (let remainingAge = age + 1; remainingAge <= desiredEndAge; remainingAge++) {
        const remainingTotalYears = remainingAge - currentAge + 1
        const remainingInflationFactor = Math.pow(1 + inflationRate, remainingTotalYears)
        projections.push({
          age: remainingAge,
          balanceNominal: 0,
          balanceReal: 0,
          totalContributions,
          totalGrowth: totalGrowthAtRetirement,
          annualContribution: 0,
          phase: 'drawdown',
        })
      }
      break
    }
  }

  const yearsMoneyLasts = moneyRunsOutAge
    ? moneyRunsOutAge - retirementAge
    : desiredEndAge - retirementAge

  return {
    projections,
    retirementBalance,
    totalContributions,
    totalGrowth: totalGrowthAtRetirement,
    moneyRunsOutAge,
    yearsMoneyLasts,
    drawdownRate,
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/engine/projections.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/projections.ts src/engine/projections.test.ts
git commit -m "feat: implement projection engine with accumulation and drawdown phases"
```

---

### Task 4: Sensitivity Engine (TDD)

**Files:**
- Create: `src/engine/sensitivity.ts`, `src/engine/sensitivity.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/engine/sensitivity.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { runScenarios, runSensitivityRange } from './sensitivity'
import { UserInputs, INPUT_DEFAULTS, ScenarioInput } from './types'

describe('sensitivity engine', () => {
  const baseInputs: UserInputs = { ...INPUT_DEFAULTS }

  describe('runScenarios', () => {
    it('runs multiple scenarios and returns parallel results', () => {
      const scenarios: ScenarioInput[] = [
        { id: '1', name: 'Conservative', inputs: { ...baseInputs, growthRate: 0.05 } },
        { id: '2', name: 'Aggressive', inputs: { ...baseInputs, growthRate: 0.10 } },
      ]
      const results = runScenarios(scenarios)
      expect(results).toHaveLength(2)
      expect(results[0].scenario.name).toBe('Conservative')
      expect(results[1].scenario.name).toBe('Aggressive')
      expect(results[1].result.retirementBalance).toBeGreaterThan(
        results[0].result.retirementBalance
      )
    })
  })

  describe('runSensitivityRange', () => {
    it('varies a single parameter across a range', () => {
      const results = runSensitivityRange(
        baseInputs,
        'retirementAge',
        [55, 60, 65, 70]
      )
      expect(results).toHaveLength(4)
      // Later retirement = more money
      expect(results[3].result.retirementBalance).toBeGreaterThan(
        results[0].result.retirementBalance
      )
    })

    it('returns results with correct input overrides', () => {
      const results = runSensitivityRange(
        baseInputs,
        'monthlyContribution',
        [200, 500, 1000]
      )
      expect(results[0].scenario.inputs.monthlyContribution).toBe(200)
      expect(results[1].scenario.inputs.monthlyContribution).toBe(500)
      expect(results[2].scenario.inputs.monthlyContribution).toBe(1000)
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/engine/sensitivity.test.ts
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement sensitivity engine**

Create `src/engine/sensitivity.ts`:

```typescript
import { UserInputs, ScenarioInput, ScenarioResult } from './types'
import { calculateProjection } from './projections'

export function runScenarios(scenarios: ScenarioInput[]): ScenarioResult[] {
  return scenarios.map(scenario => ({
    scenario,
    result: calculateProjection(scenario.inputs),
  }))
}

export function runSensitivityRange(
  baseInputs: UserInputs,
  parameter: keyof UserInputs,
  values: number[]
): ScenarioResult[] {
  const scenarios: ScenarioInput[] = values.map((value, index) => ({
    id: `sensitivity-${index}`,
    name: `${parameter}: ${value}`,
    inputs: { ...baseInputs, [parameter]: value },
  }))
  return runScenarios(scenarios)
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/engine/sensitivity.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/sensitivity.ts src/engine/sensitivity.test.ts
git commit -m "feat: implement sensitivity engine for scenario comparison and range analysis"
```

---

### Task 5: Zustand Stores

**Files:**
- Create: `src/store/useInputStore.ts`, `src/store/useScenarioStore.ts`, `src/store/useUIStore.ts`

- [ ] **Step 1: Create input store**

Create `src/store/useInputStore.ts`:

```typescript
import { create } from 'zustand'
import { UserInputs, INPUT_DEFAULTS } from '../engine/types'

interface InputState {
  inputs: UserInputs
  baseline: UserInputs // snapshot from onboarding completion
  hasCompletedOnboarding: boolean
  setInput: <K extends keyof UserInputs>(key: K, value: UserInputs[K]) => void
  setInputs: (partial: Partial<UserInputs>) => void
  completeOnboarding: () => void
  resetToBaseline: () => void
}

export const useInputStore = create<InputState>((set, get) => ({
  inputs: { ...INPUT_DEFAULTS },
  baseline: { ...INPUT_DEFAULTS },
  hasCompletedOnboarding: false,
  setInput: (key, value) =>
    set(state => ({ inputs: { ...state.inputs, [key]: value } })),
  setInputs: (partial) =>
    set(state => ({ inputs: { ...state.inputs, ...partial } })),
  completeOnboarding: () =>
    set(state => ({ baseline: { ...state.inputs }, hasCompletedOnboarding: true })),
  resetToBaseline: () =>
    set(state => ({ inputs: { ...state.baseline } })),
}))
```

- [ ] **Step 2: Create scenario store with localStorage**

Create `src/store/useScenarioStore.ts`:

```typescript
import { create } from 'zustand'
import { ScenarioInput } from '../engine/types'
import { SCENARIO_STORAGE_KEY, MAX_SCENARIOS } from '../utils/constants'

function loadScenarios(): ScenarioInput[] {
  try {
    const stored = localStorage.getItem(SCENARIO_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveScenarios(scenarios: ScenarioInput[]): void {
  try {
    localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(scenarios))
  } catch {
    // localStorage unavailable (private browsing) — silently fail
  }
}

interface ScenarioState {
  scenarios: ScenarioInput[]
  addScenario: (scenario: ScenarioInput) => boolean // false if at max
  removeScenario: (id: string) => void
  clearScenarios: () => void
}

export const useScenarioStore = create<ScenarioState>((set, get) => ({
  scenarios: loadScenarios(),
  addScenario: (scenario) => {
    const current = get().scenarios
    if (current.length >= MAX_SCENARIOS) return false
    const updated = [...current, scenario]
    saveScenarios(updated)
    set({ scenarios: updated })
    return true
  },
  removeScenario: (id) => {
    const updated = get().scenarios.filter(s => s.id !== id)
    saveScenarios(updated)
    set({ scenarios: updated })
  },
  clearScenarios: () => {
    saveScenarios([])
    set({ scenarios: [] })
  },
}))
```

- [ ] **Step 3: Create UI store**

Create `src/store/useUIStore.ts`:

```typescript
import { create } from 'zustand'

interface UIState {
  showRealDollars: boolean
  toggleDollarMode: () => void
  earnedBadges: Set<string>
  earnBadge: (badgeId: string) => void
  dismissedNudges: Set<string>
  dismissNudge: (nudgeId: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  showRealDollars: true,
  toggleDollarMode: () =>
    set(state => ({ showRealDollars: !state.showRealDollars })),
  earnedBadges: new Set<string>(),
  earnBadge: (badgeId) =>
    set(state => ({
      earnedBadges: new Set([...state.earnedBadges, badgeId]),
    })),
  dismissedNudges: new Set<string>(),
  dismissNudge: (nudgeId) =>
    set(state => ({
      dismissedNudges: new Set([...state.dismissedNudges, nudgeId]),
    })),
}))
```

- [ ] **Step 4: Commit**

```bash
git add src/store/
git commit -m "feat: add Zustand stores for inputs, scenarios (localStorage), and UI state"
```

---

### Task 6: Shared UI Components

**Files:**
- Create: `src/components/shared/ConceptTooltip.tsx`, `src/components/shared/ProgressBar.tsx`, `src/components/shared/MilestoneToast.tsx`, `src/components/shared/SliderInput.tsx`, `src/components/shared/CurrencyInput.tsx`, `src/components/shared/Badge.tsx`

- [ ] **Step 1: Create SliderInput**

Create `src/components/shared/SliderInput.tsx`:

```typescript
import { formatCurrency, formatPercentage } from '../../utils/formatters'

interface SliderInputProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  format?: 'currency' | 'percentage' | 'integer'
  tooltip?: string
}

export function SliderInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = 'integer',
  tooltip,
}: SliderInputProps) {
  const displayValue =
    format === 'currency'
      ? formatCurrency(value)
      : format === 'percentage'
        ? formatPercentage(value)
        : String(value)

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {tooltip && <ConceptTooltipInline text={tooltip} />}
        </label>
        <span className="text-sm font-semibold text-gray-900">{displayValue}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        aria-label={`${label}: ${displayValue}`}
      />
    </div>
  )
}

function ConceptTooltipInline({ text }: { text: string }) {
  return (
    <span className="relative group ml-1 inline-flex">
      <button
        className="w-4 h-4 rounded-full bg-gray-300 text-gray-600 text-xs flex items-center justify-center"
        aria-label="More info"
        type="button"
      >
        ?
      </button>
      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-3 py-2 w-56 z-10">
        {text}
      </span>
    </span>
  )
}
```

- [ ] **Step 2: Create CurrencyInput**

Create `src/components/shared/CurrencyInput.tsx`:

```typescript
import { useState, useEffect } from 'react'

interface CurrencyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  tooltip?: string
}

export function CurrencyInput({
  label,
  value,
  onChange,
  min = 0,
  max = 10000000,
  tooltip,
}: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(value.toLocaleString('en-US'))
  const [isFocused, setIsFocused] = useState(false)

  // Sync display when value changes externally (e.g., guided prompts)
  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(value.toLocaleString('en-US'))
    }
  }, [value, isFocused])

  const handleBlur = () => {
    const parsed = Number(displayValue.replace(/[^0-9.-]/g, ''))
    const clamped = Math.min(max, Math.max(min, isNaN(parsed) ? 0 : parsed))
    onChange(clamped)
    setDisplayValue(clamped.toLocaleString('en-US'))
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={(e) => setDisplayValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => { setIsFocused(false); handleBlur() }}
          className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          aria-label={label}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create ConceptTooltip**

Create `src/components/shared/ConceptTooltip.tsx`:

```typescript
import { useState } from 'react'

interface ConceptTooltipProps {
  term: string
  explanation: string
  children: React.ReactNode
}

export function ConceptTooltip({ term, explanation, children }: ConceptTooltipProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <span className="relative inline">
      {children}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="ml-1 w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 text-xs inline-flex items-center justify-center hover:bg-emerald-200"
        aria-label={`Learn about ${term}`}
        type="button"
      >
        ?
      </button>
      {isOpen && (
        <div className="absolute bottom-6 left-0 bg-white border border-gray-200 shadow-lg rounded-lg p-3 w-64 z-20">
          <p className="text-xs font-semibold text-emerald-700 mb-1">{term}</p>
          <p className="text-xs text-gray-600">{explanation}</p>
        </div>
      )}
    </span>
  )
}
```

- [ ] **Step 4: Create ProgressBar**

Create `src/components/shared/ProgressBar.tsx`:

```typescript
interface ProgressBarProps {
  currentStep: number
  totalSteps: number
}

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const percentage = (currentStep / totalSteps) * 100

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Step {currentStep} of {totalSteps}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create MilestoneToast**

Create `src/components/shared/MilestoneToast.tsx`:

```typescript
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrencyCompact } from '../../utils/formatters'

interface MilestoneToastProps {
  amount: number | null
  onDismiss: () => void
}

const MESSAGES: Record<number, string> = {
  100000: 'Six figures! Your future is looking bright.',
  500000: 'Half a million! Compound interest is doing its thing.',
  1000000: 'Your future self just became a millionaire!',
}

export function MilestoneToast({ amount, onDismiss }: MilestoneToastProps) {
  return (
    <AnimatePresence>
      {amount && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed bottom-6 right-6 bg-emerald-600 text-white rounded-xl shadow-xl px-6 py-4 max-w-sm z-50"
          onClick={onDismiss}
        >
          <p className="text-2xl font-bold mb-1">{formatCurrencyCompact(amount)}</p>
          <p className="text-sm opacity-90">{MESSAGES[amount] ?? 'A new milestone reached!'}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
```

- [ ] **Step 6: Create Badge**

Create `src/components/shared/Badge.tsx`:

```typescript
import { motion } from 'framer-motion'

interface BadgeProps {
  name: string
  description: string
  earned: boolean
}

export function Badge({ name, description, earned }: BadgeProps) {
  return (
    <motion.div
      initial={earned ? { scale: 0 } : false}
      animate={earned ? { scale: 1 } : {}}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
        earned
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-gray-50 border-gray-200 text-gray-400'
      }`}
    >
      <span className="text-lg">{earned ? '&#9733;' : '&#9734;'}</span>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs opacity-75">{description}</p>
      </div>
    </motion.div>
  )
}
```

- [ ] **Step 7: Verify app still compiles**

```bash
npx tsc --noEmit
```

Expected: No TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add src/components/shared/
git commit -m "feat: add shared UI components — slider, currency input, tooltip, progress, badges, milestones"
```

---

### Task 7: Onboarding Flow

**Files:**
- Create: `src/components/onboarding/OnboardingLayout.tsx`, `src/components/onboarding/YourBasics.tsx`, `src/components/onboarding/YourInvestments.tsx`, `src/components/onboarding/YourRetirement.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create OnboardingLayout**

Create `src/components/onboarding/OnboardingLayout.tsx`:

```typescript
import { useParams, useNavigate } from 'react-router-dom'
import { ProgressBar } from '../shared/ProgressBar'
import { useInputStore } from '../../store/useInputStore'

const CHAPTER_TITLES = ['Your Basics', 'Your Investments', 'Your Retirement']

export function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { step } = useParams<{ step: string }>()
  const currentStep = Number(step) || 1
  const navigate = useNavigate()
  const completeOnboarding = useInputStore(s => s.completeOnboarding)

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <ProgressBar currentStep={currentStep} totalSteps={3} />
        <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-2">
          {CHAPTER_TITLES[currentStep - 1]}
        </h1>
        <p className="text-gray-500 mb-6 text-sm">
          Chapter {currentStep} of 3
        </p>
        {children}
        <div className="flex justify-between mt-8">
          {currentStep > 1 && (
            <button
              onClick={() => navigate(`/onboarding/${currentStep - 1}`)}
              className="px-6 py-2 text-gray-600 hover:text-gray-900"
            >
              Back
            </button>
          )}
          <div />
          <button
            onClick={() => {
              if (currentStep < 3) {
                navigate(`/onboarding/${currentStep + 1}`)
              } else {
                completeOnboarding()
                navigate('/dashboard')
              }
            }}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
          >
            {currentStep < 3 ? 'Continue' : 'See Your Plan'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create YourBasics**

Create `src/components/onboarding/YourBasics.tsx`:

```typescript
import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { CurrencyInput } from '../shared/CurrencyInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourBasics() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout>
      <SliderInput
        label="Your current age"
        value={inputs.currentAge}
        {...INPUT_RANGES.currentAge}
        onChange={(v) => setInput('currentAge', v)}
      />
      <SliderInput
        label="When do you want to retire?"
        value={inputs.retirementAge}
        min={inputs.currentAge + 1}
        max={INPUT_RANGES.retirementAge.max}
        step={INPUT_RANGES.retirementAge.step}
        onChange={(v) => setInput('retirementAge', v)}
        tooltip="The age you plan to stop working and start living off your investments."
      />
      <CurrencyInput
        label="Annual income"
        value={inputs.annualIncome}
        onChange={(v) => setInput('annualIncome', v)}
        max={INPUT_RANGES.annualIncome.max}
        tooltip="Your current yearly earnings before taxes."
      />
      <SliderInput
        label="Expected salary growth per year"
        value={inputs.salaryGrowthRate}
        {...INPUT_RANGES.salaryGrowthRate}
        onChange={(v) => setInput('salaryGrowthRate', v)}
        format="percentage"
        tooltip="How much you expect your salary to increase each year. 3% is a typical estimate."
      />
    </OnboardingLayout>
  )
}
```

- [ ] **Step 3: Create YourInvestments**

Create `src/components/onboarding/YourInvestments.tsx`:

```typescript
import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { CurrencyInput } from '../shared/CurrencyInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourInvestments() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout>
      <CurrencyInput
        label="Current savings & investments"
        value={inputs.currentSavings}
        onChange={(v) => setInput('currentSavings', v)}
        max={INPUT_RANGES.currentSavings.max}
        tooltip="The total value of your retirement accounts, brokerage accounts, and savings."
      />
      <SliderInput
        label="Monthly contribution"
        value={inputs.monthlyContribution}
        {...INPUT_RANGES.monthlyContribution}
        onChange={(v) => setInput('monthlyContribution', v)}
        format="currency"
        tooltip="How much you invest each month. This includes 401k, IRA, and brokerage contributions."
      />
      <SliderInput
        label="Expected annual growth rate"
        value={inputs.growthRate}
        {...INPUT_RANGES.growthRate}
        onChange={(v) => setInput('growthRate', v)}
        format="percentage"
        tooltip="The average yearly return you expect from your investments. The S&P 500 has historically returned about 7% after inflation."
      />
      <SliderInput
        label="Expected inflation rate"
        value={inputs.inflationRate}
        {...INPUT_RANGES.inflationRate}
        onChange={(v) => setInput('inflationRate', v)}
        format="percentage"
        tooltip="How fast prices rise each year. Inflation erodes purchasing power — $1 today won't buy as much in 30 years. 3% is a common estimate."
      />
    </OnboardingLayout>
  )
}
```

- [ ] **Step 4: Create YourRetirement**

Create `src/components/onboarding/YourRetirement.tsx`:

```typescript
import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourRetirement() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout>
      <SliderInput
        label="Monthly spending in retirement"
        value={inputs.monthlySpendingInRetirement}
        {...INPUT_RANGES.monthlySpendingInRetirement}
        onChange={(v) => setInput('monthlySpendingInRetirement', v)}
        format="currency"
        tooltip="How much you plan to spend per month in retirement, in today's dollars. Include housing, food, healthcare, travel — everything."
      />
      <SliderInput
        label="How long should your money last?"
        value={inputs.desiredEndAge}
        min={inputs.retirementAge + 1}
        max={INPUT_RANGES.desiredEndAge.max}
        step={INPUT_RANGES.desiredEndAge.step}
        onChange={(v) => setInput('desiredEndAge', v)}
        tooltip="Plan conservatively — many people live into their 90s. Running out of money at 85 when you live to 95 is a real risk."
      />
    </OnboardingLayout>
  )
}
```

- [ ] **Step 5: Wire up App.tsx routes**

Replace `src/App.tsx`:

```typescript
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { YourBasics } from './components/onboarding/YourBasics'
import { YourInvestments } from './components/onboarding/YourInvestments'
import { YourRetirement } from './components/onboarding/YourRetirement'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/1" element={<YourBasics />} />
        <Route path="/onboarding/2" element={<YourInvestments />} />
        <Route path="/onboarding/3" element={<YourRetirement />} />
        <Route path="/dashboard" element={<div className="p-8">Dashboard (coming next)</div>} />
        <Route path="/lab" element={<div className="p-8">Sensitivity Lab (coming soon)</div>} />
      </Routes>
    </HashRouter>
  )
}

export default App
```

- [ ] **Step 6: Verify onboarding works in browser**

```bash
npm run dev
```

Expected: Navigate through 3 onboarding chapters, sliders and inputs work, "See Your Plan" goes to `/dashboard`.

- [ ] **Step 7: Commit**

```bash
git add src/components/onboarding/ src/App.tsx
git commit -m "feat: add 3-chapter onboarding flow with input forms and navigation"
```

---

### Task 8: Dashboard Page

**Files:**
- Create: `src/components/dashboard/DashboardPage.tsx`, `src/components/dashboard/PortfolioGrowthChart.tsx`, `src/components/dashboard/ContributionBreakdown.tsx`, `src/components/dashboard/NarrativeTimeline.tsx`, `src/components/dashboard/RetirementRunway.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create PortfolioGrowthChart**

Create `src/components/dashboard/PortfolioGrowthChart.tsx`:

```typescript
import { useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { YearProjection } from '../../engine/types'
import { useUIStore } from '../../store/useUIStore'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

interface Props {
  projections: YearProjection[]
  retirementAge: number
}

export function PortfolioGrowthChart({ projections, retirementAge }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const data = useMemo(
    () =>
      projections.map(p => ({
        age: p.age,
        value: showReal ? p.balanceReal : p.balanceNominal,
        phase: p.phase,
      })),
    [projections, showReal]
  )

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Growth</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="age"
            tickFormatter={(v) => `${v}`}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickFormatter={formatCurrencyCompact}
            tick={{ fontSize: 12 }}
            width={60}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrencyCompact(value), showReal ? 'Balance (today\'s $)' : 'Balance']}
            labelFormatter={(age) => formatAge(age as number)}
          />
          <ReferenceLine
            x={retirementAge}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: 'Retirement', position: 'top', fontSize: 11 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            fill="url(#colorGrowth)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2: Create ContributionBreakdown**

Create `src/components/dashboard/ContributionBreakdown.tsx`:

```typescript
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency, formatCurrencyCompact } from '../../utils/formatters'

interface Props {
  totalContributions: number
  totalGrowth: number
}

const COLORS = ['#6ee7b7', '#10b981']

export function ContributionBreakdown({ totalContributions, totalGrowth }: Props) {
  const data = [
    { name: 'Your Contributions', value: totalContributions },
    { name: 'Investment Growth', value: totalGrowth },
  ]

  const growthPercentage = totalGrowth / (totalContributions + totalGrowth) * 100

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Where Your Money Comes From</h3>
      <p className="text-sm text-gray-500 mb-4">
        {growthPercentage.toFixed(0)}% of your retirement balance is from investment growth — money your money made for you.
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            dataKey="value"
            label={({ name, value }) => `${name}: ${formatCurrencyCompact(value)}`}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 3: Create NarrativeTimeline**

Create `src/components/dashboard/NarrativeTimeline.tsx`:

```typescript
import { motion } from 'framer-motion'
import { YearProjection } from '../../engine/types'
import { formatCurrencyCompact } from '../../utils/formatters'
import { useUIStore } from '../../store/useUIStore'
import { MILESTONE_THRESHOLDS } from '../../utils/constants'

interface Props {
  projections: YearProjection[]
  retirementAge: number
  currentAge: number
}

interface Milestone {
  age: number
  message: string
}

export function NarrativeTimeline({ projections, retirementAge, currentAge }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const milestones: Milestone[] = []

  // Dollar threshold milestones ($100K, $500K, $1M)
  for (const threshold of MILESTONE_THRESHOLDS) {
    const crossed = projections.find(p => {
      const value = showReal ? p.balanceReal : p.balanceNominal
      return value >= threshold && p.phase === 'accumulation'
    })
    if (crossed) {
      const label = threshold >= 1_000_000
        ? 'Your future self just became a millionaire!'
        : `You've hit ${formatCurrencyCompact(threshold)}!`
      milestones.push({ age: crossed.age, message: label })
    }
  }

  // Age milestones
  const ages = [30, 40, 50, retirementAge]
  for (const age of ages) {
    const point = projections.find(p => p.age === age)
    if (point && age > currentAge) {
      const value = showReal ? point.balanceReal : point.balanceNominal
      if (age === retirementAge) {
        milestones.push({ age, message: `At retirement (${age}), you'll have ${formatCurrencyCompact(value)}.` })
      } else {
        milestones.push({ age, message: `By ${age}, you'll have ${formatCurrencyCompact(value)}.` })
      }
    }
  }

  // Crossover milestone: growth > contributions
  const crossover = projections.find(p => p.totalGrowth > p.totalContributions && p.phase === 'accumulation')
  if (crossover) {
    milestones.push({
      age: crossover.age,
      message: `By ${crossover.age}, your investments will have earned more than you've contributed. Compound interest at work!`,
    })
  }

  milestones.sort((a, b) => a.age - b.age)

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Story</h3>
      <div className="space-y-4">
        {milestones.map((m, i) => (
          <motion.div
            key={m.age}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex gap-3 items-start"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
              {m.age}
            </div>
            <p className="text-sm text-gray-700 pt-1">{m.message}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create RetirementRunway**

Create `src/components/dashboard/RetirementRunway.tsx`:

```typescript
interface Props {
  retirementAge: number
  desiredEndAge: number
  moneyRunsOutAge: number | null
  yearsMoneyLasts: number
}

export function RetirementRunway({
  retirementAge,
  desiredEndAge,
  moneyRunsOutAge,
  yearsMoneyLasts,
}: Props) {
  const totalSpan = desiredEndAge - retirementAge
  const coveredSpan = moneyRunsOutAge ? moneyRunsOutAge - retirementAge : totalSpan
  const percentage = Math.min(100, (coveredSpan / totalSpan) * 100)
  const isFullyCovered = moneyRunsOutAge === null

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Retirement Runway</h3>
      <p className="text-sm text-gray-500 mb-4">
        {isFullyCovered
          ? `Your money lasts through age ${desiredEndAge}. You're on track for a comfortable retirement.`
          : `Your money would run out at age ${moneyRunsOutAge} — that's ${desiredEndAge - moneyRunsOutAge!} years short. Try adjusting your plan in the Sensitivity Lab.`}
      </p>
      <div className="relative">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Age {retirementAge}</span>
          <span>Age {desiredEndAge}</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isFullyCovered ? 'bg-emerald-500' : percentage > 60 ? 'bg-amber-400' : 'bg-red-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-emerald-600 font-medium">{coveredSpan} years covered</span>
          {!isFullyCovered && (
            <span className="text-red-500 font-medium">{desiredEndAge - moneyRunsOutAge!} year gap</span>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create DashboardPage**

Create `src/components/dashboard/DashboardPage.tsx`:

```typescript
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInputStore } from '../../store/useInputStore'
import { useUIStore } from '../../store/useUIStore'
import { calculateProjection } from '../../engine/projections'
import { PortfolioGrowthChart } from './PortfolioGrowthChart'
import { ContributionBreakdown } from './ContributionBreakdown'
import { NarrativeTimeline } from './NarrativeTimeline'
import { RetirementRunway } from './RetirementRunway'
import { formatCurrencyCompact } from '../../utils/formatters'

export function DashboardPage() {
  const inputs = useInputStore(s => s.inputs)
  const { showRealDollars, toggleDollarMode } = useUIStore()
  const navigate = useNavigate()

  const result = useMemo(() => calculateProjection(inputs), [inputs])

  const isEmpty = inputs.currentSavings === 0 && inputs.monthlyContribution === 0

  if (isEmpty) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-xl font-semibold text-gray-800 mb-2">No data yet</p>
          <p className="text-gray-500 mb-6">
            Add a monthly contribution to see your retirement projection.
          </p>
          <button
            onClick={() => navigate('/onboarding/2')}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Set Up Investments
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Your Retirement Plan</h1>
          <div className="flex gap-3 items-center">
            <button
              onClick={toggleDollarMode}
              className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-3 py-1"
            >
              {showRealDollars ? "Today's $" : 'Nominal $'}
            </button>
            <button
              onClick={() => navigate('/lab')}
              className="text-sm bg-emerald-600 text-white rounded-lg px-4 py-1.5 hover:bg-emerald-700"
            >
              Sensitivity Lab
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          <PortfolioGrowthChart
            projections={result.projections}
            retirementAge={inputs.retirementAge}
          />

          <div className="grid md:grid-cols-2 gap-6">
            <ContributionBreakdown
              totalContributions={result.totalContributions}
              totalGrowth={result.totalGrowth}
            />
            <RetirementRunway
              retirementAge={inputs.retirementAge}
              desiredEndAge={inputs.desiredEndAge}
              moneyRunsOutAge={result.moneyRunsOutAge}
              yearsMoneyLasts={result.yearsMoneyLasts}
            />
          </div>

          <NarrativeTimeline
            projections={result.projections}
            retirementAge={inputs.retirementAge}
            currentAge={inputs.currentAge}
          />
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/onboarding/1')}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Edit Inputs
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Update App.tsx to use DashboardPage**

In `src/App.tsx`, add import and route:

```typescript
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { YourBasics } from './components/onboarding/YourBasics'
import { YourInvestments } from './components/onboarding/YourInvestments'
import { YourRetirement } from './components/onboarding/YourRetirement'
import { DashboardPage } from './components/dashboard/DashboardPage'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/1" element={<YourBasics />} />
        <Route path="/onboarding/2" element={<YourInvestments />} />
        <Route path="/onboarding/3" element={<YourRetirement />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/lab" element={<div className="p-8">Sensitivity Lab (coming next)</div>} />
      </Routes>
    </HashRouter>
  )
}

export default App
```

- [ ] **Step 7: Verify dashboard works in browser**

```bash
npm run dev
```

Expected: Complete onboarding, land on dashboard with 4 panels: growth chart, contribution breakdown, retirement runway, narrative timeline.

- [ ] **Step 8: Commit**

```bash
git add src/components/dashboard/ src/App.tsx
git commit -m "feat: add dashboard with portfolio chart, contribution breakdown, narrative, and runway"
```

---

### Task 9: Sensitivity Lab

**Files:**
- Create: `src/components/sensitivity/SensitivityPage.tsx`, `src/components/sensitivity/SliderExplorer.tsx`, `src/components/sensitivity/ScenarioManager.tsx`, `src/components/sensitivity/ComparisonChart.tsx`, `src/components/sensitivity/ComparisonTable.tsx`, `src/components/sensitivity/GuidedPrompts.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create SliderExplorer**

Create `src/components/sensitivity/SliderExplorer.tsx`:

```typescript
import { useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useInputStore } from '../../store/useInputStore'
import { useUIStore } from '../../store/useUIStore'
import { SliderInput } from '../shared/SliderInput'
import { INPUT_RANGES } from '../../engine/types'
import { calculateProjection } from '../../engine/projections'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

export function SliderExplorer() {
  const { inputs, setInput, baseline } = useInputStore()
  const showReal = useUIStore(s => s.showRealDollars)

  const result = useMemo(() => calculateProjection(inputs), [inputs])
  const baselineResult = useMemo(() => calculateProjection(baseline), [baseline])

  const balanceDiff = result.retirementBalance - baselineResult.retirementBalance
  const yearsDiff = result.yearsMoneyLasts - baselineResult.yearsMoneyLasts

  const chartData = result.projections.map(p => ({
    age: p.age,
    value: showReal ? p.balanceReal : p.balanceNominal,
  }))

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Preview</h3>
        {balanceDiff !== 0 && (
          <p className={`text-sm mb-3 ${balanceDiff > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {balanceDiff > 0 ? '+' : ''}{formatCurrencyCompact(balanceDiff)} at retirement
            {yearsDiff !== 0 && ` | ${yearsDiff > 0 ? '+' : ''}${yearsDiff} years of runway`}
          </p>
        )}
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <XAxis dataKey="age" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} width={55} />
            <Tooltip
              formatter={(v: number) => [formatCurrencyCompact(v), 'Balance']}
              labelFormatter={(a) => formatAge(a as number)}
            />
            <ReferenceLine x={inputs.retirementAge} stroke="#f59e0b" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="value" stroke="#10b981" fill="#d1fae5" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Adjust Variables</h3>
        <SliderInput
          label="Retirement age"
          value={inputs.retirementAge}
          min={inputs.currentAge + 1}
          max={INPUT_RANGES.retirementAge.max}
          step={1}
          onChange={(v) => setInput('retirementAge', v)}
        />
        <SliderInput
          label="Monthly contribution"
          value={inputs.monthlyContribution}
          {...INPUT_RANGES.monthlyContribution}
          onChange={(v) => setInput('monthlyContribution', v)}
          format="currency"
        />
        <SliderInput
          label="Growth rate"
          value={inputs.growthRate}
          {...INPUT_RANGES.growthRate}
          onChange={(v) => setInput('growthRate', v)}
          format="percentage"
        />
        <SliderInput
          label="Salary growth"
          value={inputs.salaryGrowthRate}
          {...INPUT_RANGES.salaryGrowthRate}
          onChange={(v) => setInput('salaryGrowthRate', v)}
          format="percentage"
        />
        <SliderInput
          label="Retirement spending"
          value={inputs.monthlySpendingInRetirement}
          {...INPUT_RANGES.monthlySpendingInRetirement}
          onChange={(v) => setInput('monthlySpendingInRetirement', v)}
          format="currency"
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create ScenarioManager**

Create `src/components/sensitivity/ScenarioManager.tsx`:

```typescript
import { useInputStore } from '../../store/useInputStore'
import { useScenarioStore } from '../../store/useScenarioStore'
import { MAX_SCENARIOS } from '../../utils/constants'
import { useState } from 'react'

export function ScenarioManager() {
  const inputs = useInputStore(s => s.inputs)
  const { scenarios, addScenario, removeScenario } = useScenarioStore()
  const [name, setName] = useState('')

  const handleSave = () => {
    const scenarioName = name.trim() || `Scenario ${scenarios.length + 1}`
    const success = addScenario({
      id: crypto.randomUUID(),
      name: scenarioName,
      inputs: { ...inputs },
    })
    if (success) setName('')
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Saved Scenarios</h3>

      {scenarios.length < MAX_SCENARIOS && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Scenario name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
          >
            Save Current
          </button>
        </div>
      )}

      {scenarios.length === 0 ? (
        <p className="text-sm text-gray-400">No saved scenarios yet. Adjust sliders and save to compare.</p>
      ) : (
        <ul className="space-y-2">
          {scenarios.map(s => (
            <li key={s.id} className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2">
              <span className="text-sm font-medium text-gray-700">{s.name}</span>
              <button
                onClick={() => removeScenario(s.id)}
                className="text-xs text-red-400 hover:text-red-600"
                aria-label={`Remove ${s.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {scenarios.length >= MAX_SCENARIOS && (
        <p className="text-xs text-gray-400 mt-2">Maximum {MAX_SCENARIOS} scenarios. Remove one to add more.</p>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create ComparisonChart**

Create `src/components/sensitivity/ComparisonChart.tsx`:

```typescript
import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useUIStore } from '../../store/useUIStore'
import { ScenarioResult } from '../../engine/types'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

interface Props {
  results: ScenarioResult[]
}

export function ComparisonChart({ results }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const data = useMemo(() => {
    if (results.length === 0) return []
    const maxAge = Math.max(...results.flatMap(r => r.result.projections.map(p => p.age)))
    const minAge = Math.min(...results.flatMap(r => r.result.projections.map(p => p.age)))

    const byAge: Record<number, Record<string, number>> = {}

    for (let age = minAge; age <= maxAge; age++) {
      byAge[age] = { age }
    }

    for (const sr of results) {
      for (const p of sr.result.projections) {
        if (byAge[p.age]) {
          byAge[p.age][sr.scenario.name] = showReal ? p.balanceReal : p.balanceNominal
        }
      }
    }

    return Object.values(byAge).sort((a, b) => a.age - b.age)
  }, [results, showReal])

  if (results.length === 0) return null

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Scenario Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis dataKey="age" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} width={55} />
          <Tooltip
            formatter={(v: number) => formatCurrencyCompact(v)}
            labelFormatter={(a) => formatAge(a as number)}
          />
          <Legend />
          {results.map((sr, i) => (
            <Line
              key={sr.scenario.id}
              type="monotone"
              dataKey={sr.scenario.name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 4: Create ComparisonTable**

Create `src/components/sensitivity/ComparisonTable.tsx`:

```typescript
import { ScenarioResult } from '../../engine/types'
import { formatCurrency } from '../../utils/formatters'

interface Props {
  results: ScenarioResult[]
}

export function ComparisonTable({ results }: Props) {
  if (results.length === 0) return null

  const metrics = results.map(sr => ({
    name: sr.scenario.name,
    retirementAge: sr.scenario.inputs.retirementAge,
    totalSaved: sr.result.retirementBalance,
    yearsLasts: sr.result.yearsMoneyLasts,
    monthlyWithdrawal: sr.scenario.inputs.monthlySpendingInRetirement,
  }))

  const bestSaved = Math.max(...metrics.map(m => m.totalSaved))
  const bestYears = Math.max(...metrics.map(m => m.yearsLasts))

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 overflow-x-auto">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Side-by-Side</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 text-gray-500 font-medium">Scenario</th>
            <th className="text-right py-2 text-gray-500 font-medium">Retire At</th>
            <th className="text-right py-2 text-gray-500 font-medium">Total Saved</th>
            <th className="text-right py-2 text-gray-500 font-medium">Years Lasts</th>
            <th className="text-right py-2 text-gray-500 font-medium">Monthly Withdrawal</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map(m => (
            <tr key={m.name} className="border-b border-gray-100">
              <td className="py-2 font-medium text-gray-800">{m.name}</td>
              <td className="py-2 text-right">{m.retirementAge}</td>
              <td className={`py-2 text-right ${m.totalSaved === bestSaved ? 'text-emerald-600 font-semibold' : ''}`}>
                {formatCurrency(m.totalSaved)}
              </td>
              <td className={`py-2 text-right ${m.yearsLasts === bestYears ? 'text-emerald-600 font-semibold' : ''}`}>
                {m.yearsLasts}
              </td>
              <td className="py-2 text-right">{formatCurrency(m.monthlyWithdrawal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 5: Create GuidedPrompts**

Create `src/components/sensitivity/GuidedPrompts.tsx`:

```typescript
import { useInputStore } from '../../store/useInputStore'
import { UserInputs } from '../../engine/types'

interface Prompt {
  label: string
  apply: (baseline: UserInputs) => Partial<UserInputs>
}

const PROMPTS: Prompt[] = [
  {
    label: 'What if I retire 5 years earlier?',
    apply: (b) => ({ retirementAge: b.retirementAge - 5 }),
  },
  {
    label: 'What if I increase contributions by $200/mo?',
    apply: (b) => ({ monthlyContribution: b.monthlyContribution + 200 }),
  },
  {
    label: 'What if the market only returns 5%?',
    apply: () => ({ growthRate: 0.05 }),
  },
  {
    label: 'What if I spend $1,000 less in retirement?',
    apply: (b) => ({ monthlySpendingInRetirement: Math.max(500, b.monthlySpendingInRetirement - 1000) }),
  },
]

export function GuidedPrompts() {
  const { baseline, setInputs, resetToBaseline } = useInputStore()

  const handlePrompt = (prompt: Prompt) => {
    const overrides = prompt.apply(baseline)
    setInputs({ ...baseline, ...overrides })
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Not sure where to start?</h3>
      <p className="text-sm text-gray-500 mb-4">Try one of these common questions:</p>
      <div className="flex flex-wrap gap-2">
        {PROMPTS.map(p => (
          <button
            key={p.label}
            onClick={() => handlePrompt(p)}
            className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm hover:bg-emerald-100 border border-emerald-200"
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={resetToBaseline}
          className="px-4 py-2 bg-gray-50 text-gray-600 rounded-full text-sm hover:bg-gray-100 border border-gray-200"
        >
          Reset to baseline
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Create SensitivityPage**

Create `src/components/sensitivity/SensitivityPage.tsx`:

```typescript
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useScenarioStore } from '../../store/useScenarioStore'
import { runScenarios } from '../../engine/sensitivity'
import { SliderExplorer } from './SliderExplorer'
import { ScenarioManager } from './ScenarioManager'
import { ComparisonChart } from './ComparisonChart'
import { ComparisonTable } from './ComparisonTable'
import { GuidedPrompts } from './GuidedPrompts'

export function SensitivityPage() {
  const scenarios = useScenarioStore(s => s.scenarios)
  const navigate = useNavigate()

  const scenarioResults = useMemo(
    () => (scenarios.length > 0 ? runScenarios(scenarios) : []),
    [scenarios]
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Sensitivity Lab</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-4 py-1.5"
          >
            Back to Dashboard
          </button>
        </div>

        <GuidedPrompts />

        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <SliderExplorer />
          <div className="space-y-6">
            <ScenarioManager />
            {scenarioResults.length > 0 && (
              <>
                <ComparisonChart results={scenarioResults} />
                <ComparisonTable results={scenarioResults} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Update App.tsx**

Update the `/lab` route in `src/App.tsx`:

```typescript
import { SensitivityPage } from './components/sensitivity/SensitivityPage'
// ... add import and update route:
<Route path="/lab" element={<SensitivityPage />} />
```

- [ ] **Step 8: Verify Sensitivity Lab works in browser**

```bash
npm run dev
```

Expected: Navigate to Sensitivity Lab, sliders update the live chart, can save scenarios, comparison chart and table appear with 2+ scenarios, guided prompts reset and adjust sliders.

- [ ] **Step 9: Commit**

```bash
git add src/components/sensitivity/ src/App.tsx
git commit -m "feat: add Sensitivity Lab with sliders, scenario manager, comparison, and guided prompts"
```

---

### Task 10: Milestone Toasts & Badge Integration

**Files:**
- Modify: `src/components/dashboard/DashboardPage.tsx`, `src/components/sensitivity/SensitivityPage.tsx`

- [ ] **Step 1: Add milestone detection to DashboardPage**

Update `src/components/dashboard/DashboardPage.tsx` — add these imports at the top:

```typescript
import { useState, useEffect, useMemo, useRef } from 'react'
import { MilestoneToast } from '../shared/MilestoneToast'
import { MILESTONE_THRESHOLDS } from '../../utils/constants'
```

Add this inside the `DashboardPage` component, after the `result` useMemo:

```typescript
  const [activeMilestone, setActiveMilestone] = useState<number | null>(null)
  const shownMilestones = useRef(new Set<number>())
  const earnBadge = useUIStore(s => s.earnBadge)
  const hasCompletedOnboarding = useInputStore(s => s.hasCompletedOnboarding)

  useEffect(() => {
    if (hasCompletedOnboarding) earnBadge('portfolioPlanner')
  }, [hasCompletedOnboarding])

  useEffect(() => {
    // Iterate thresholds in descending order to find the highest crossed
    const sorted = [...MILESTONE_THRESHOLDS].sort((a, b) => b - a)
    for (const threshold of sorted) {
      if (result.retirementBalance >= threshold && !shownMilestones.current.has(threshold)) {
        shownMilestones.current.add(threshold)
        setActiveMilestone(threshold)
        break
      }
    }
  }, [result.retirementBalance])
```

Add this JSX before the final closing `</div>` of the component:

```typescript
      <MilestoneToast amount={activeMilestone} onDismiss={() => setActiveMilestone(null)} />
```

- [ ] **Step 2: Add badge earning to SensitivityPage**

In `src/components/sensitivity/SensitivityPage.tsx`:

```typescript
import { useEffect } from 'react'
import { useUIStore } from '../../store/useUIStore'

// Inside SensitivityPage component:
const earnBadge = useUIStore(s => s.earnBadge)

useEffect(() => {
  if (scenarios.length >= 1) earnBadge('scenarioExplorer')
  if (scenarios.length >= 3) earnBadge('sensitivityPro')
}, [scenarios.length])
```

- [ ] **Step 3: Verify milestones and badges work**

```bash
npm run dev
```

Expected: Milestone toast appears on dashboard when projected balance crosses $100K+. Badges earned from completing onboarding and saving scenarios.

- [ ] **Step 4: Commit**

```bash
git add src/components/dashboard/DashboardPage.tsx src/components/sensitivity/SensitivityPage.tsx
git commit -m "feat: add milestone celebrations and badge earning on dashboard and sensitivity lab"
```

---

### Task 11: Edge Cases & Warning States

**Files:**
- Modify: `src/components/onboarding/YourInvestments.tsx`, `src/components/dashboard/DashboardPage.tsx`

- [ ] **Step 1: Add contribution-exceeds-income warning**

In `src/components/onboarding/YourInvestments.tsx`, after the sliders, add:

```typescript
{inputs.monthlyContribution * 12 > inputs.annualIncome && inputs.annualIncome > 0 && (
  <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
    Your monthly contribution is more than your stated income — make sure this reflects your full picture.
  </p>
)}
```

- [ ] **Step 2: Add low-runway warning to Dashboard**

In `src/components/dashboard/DashboardPage.tsx`, after computing `result`, add a warning block:

```typescript
{result.yearsMoneyLasts < 5 && !isEmpty && (
  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
    <p className="text-sm text-amber-800">
      At this rate, your savings would only last {result.yearsMoneyLasts} years in retirement.
      Try adjusting your plan in the Sensitivity Lab.
    </p>
  </div>
)}
```

- [ ] **Step 3: Verify warnings appear**

Test with extreme inputs: $0 savings, $100/mo contribution, $10,000 retirement spending.

- [ ] **Step 4: Commit**

```bash
git add src/components/onboarding/YourInvestments.tsx src/components/dashboard/DashboardPage.tsx
git commit -m "feat: add edge case warnings for contribution/income mismatch and low retirement runway"
```

---

### Task 12: Drawdown Rate Display & "Did You Know?" Nudges

**Files:**
- Modify: `src/components/dashboard/DashboardPage.tsx`
- Create: `src/components/shared/DidYouKnow.tsx`

- [ ] **Step 1: Add drawdown rate display to Dashboard**

In `src/components/dashboard/DashboardPage.tsx`, add a drawdown rate info line after the RetirementRunway component:

```typescript
<div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-2 text-sm text-gray-600">
  <span>Retirement growth rate: <strong className="text-gray-800">{formatPercentage(result.drawdownRate)}</strong></span>
  <span className="relative group">
    <button className="w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-xs flex items-center justify-center" type="button" aria-label="About drawdown rate">?</button>
    <span className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-3 py-2 w-64 z-10">
      After retirement, your portfolio shifts to more conservative investments. This rate is 60% of your pre-retirement growth rate.
    </span>
  </span>
</div>
```

Add `import { formatPercentage } from '../../utils/formatters'` to the imports.

- [ ] **Step 2: Create DidYouKnow component**

Create `src/components/shared/DidYouKnow.tsx`:

```typescript
import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '../../store/useUIStore'
import { useInputStore } from '../../store/useInputStore'
import { calculateProjection } from '../../engine/projections'
import { formatCurrencyCompact } from '../../utils/formatters'

interface Nudge {
  id: string
  condition: (inputs: ReturnType<typeof useInputStore.getState>['inputs']) => boolean
  message: (inputs: ReturnType<typeof useInputStore.getState>['inputs']) => string
}

const NUDGES: Nudge[] = [
  {
    id: 'low-contribution',
    condition: (inputs) => inputs.annualIncome > 0 && (inputs.monthlyContribution * 12) / inputs.annualIncome < 0.1,
    message: (inputs) => {
      const boosted = { ...inputs, monthlyContribution: inputs.monthlyContribution + 50 }
      const current = calculateProjection(inputs)
      const improved = calculateProjection(boosted)
      const diff = improved.retirementBalance - current.retirementBalance
      return `Did you know? Increasing your contribution by just $50/month could add ${formatCurrencyCompact(diff)} to your retirement.`
    },
  },
  {
    id: 'high-growth',
    condition: (inputs) => inputs.growthRate > 0.10,
    message: () => `Did you know? Growth rates above 10% are historically uncommon for sustained periods. Consider running a conservative scenario at 5-7% to see the difference.`,
  },
  {
    id: 'early-retirement',
    condition: (inputs) => inputs.retirementAge < 55,
    message: () => `Did you know? Retiring before 55 means you'll need your money to last longer. Make sure your runway covers 30+ years of spending.`,
  },
]

export function DidYouKnow() {
  const inputs = useInputStore(s => s.inputs)
  const { dismissedNudges, dismissNudge } = useUIStore()

  const activeNudge = useMemo(() => {
    return NUDGES.find(n => !dismissedNudges.has(n.id) && n.condition(inputs)) ?? null
  }, [inputs, dismissedNudges])

  if (!activeNudge) return null

  return (
    <AnimatePresence>
      <motion.div
        key={activeNudge.id}
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6"
      >
        <div className="flex justify-between items-start gap-3">
          <p className="text-sm text-blue-800">{activeNudge.message(inputs)}</p>
          <button
            onClick={() => dismissNudge(activeNudge.id)}
            className="text-blue-400 hover:text-blue-600 text-xs shrink-0"
            aria-label="Dismiss tip"
          >
            Dismiss
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
```

- [ ] **Step 3: Add DidYouKnow to DashboardPage**

In `src/components/dashboard/DashboardPage.tsx`, import and place `<DidYouKnow />` above the chart grid:

```typescript
import { DidYouKnow } from '../shared/DidYouKnow'

// In JSX, after the header div and before the grid:
<DidYouKnow />
```

- [ ] **Step 4: Verify nudges appear**

```bash
npm run dev
```

Expected: Set contribution to low % of income → "Did you know?" nudge appears. Dismissing it hides it permanently for the session.

- [ ] **Step 5: Commit**

```bash
git add src/components/shared/DidYouKnow.tsx src/components/dashboard/DashboardPage.tsx
git commit -m "feat: add drawdown rate display with tooltip and 'Did You Know?' contextual nudges"
```

---

### Task 13: Final Polish & Verification

**Files:**
- All files

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```

Expected: All engine tests pass.

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No type errors.

- [ ] **Step 3: Build for production**

```bash
npm run build
```

Expected: Clean build, output in `dist/`.

- [ ] **Step 4: Preview production build**

```bash
npm run preview
```

Expected: App works end-to-end: onboarding → dashboard → sensitivity lab. Charts render, sliders work, scenarios save/compare.

- [ ] **Step 5: Commit if any changes**

```bash
git add -A
git commit -m "chore: final polish and production build verification"
```

Note: Only commit if there are actual changes to commit.
