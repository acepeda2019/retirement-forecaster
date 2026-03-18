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
