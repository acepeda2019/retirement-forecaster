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
