import { UserInputs, ProjectionResult, YearProjection } from './types'
import { DRAWDOWN_RATE_MULTIPLIER } from '../utils/constants'

export function calculateProjection(inputs: UserInputs): ProjectionResult {
  const {
    currentAge, retirementAge, currentSavings, monthlyContribution,
    growthRate, inflationRate, salaryGrowthRate,
    monthlySpendingInRetirement, desiredEndAge,
  } = inputs

  const drawdownRate = growthRate * DRAWDOWN_RATE_MULTIPLIER
  const projections: YearProjection[] = []
  let balance = currentSavings
  let totalContributions = 0
  let totalGrowthAtRetirement = 0
  let moneyRunsOutAge: number | null = null

  const accumulationYears = retirementAge - currentAge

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
  // totalGrowth = growth attributable to contributions + compounding on contributions
  // (excludes the compounded initial savings, which is currentSavings * (1+growthRate)^years)
  const grownInitialSavings = currentSavings * Math.pow(1 + growthRate, accumulationYears)
  totalGrowthAtRetirement = retirementBalance - totalContributions - grownInitialSavings

  // Drawdown phase: retirementAge to desiredEndAge
  for (let age = retirementAge; age <= desiredEndAge; age++) {
    const yearsInRetirement = age - retirementAge
    const adjustedMonthlySpending =
      monthlySpendingInRetirement * Math.pow(1 + inflationRate, yearsInRetirement)

    // Monthly iteration for this year
    // Uses conservative drawdown: balance shrinks by drawdownRate and spending
    for (let month = 0; month < 12; month++) {
      balance = balance * (1 - drawdownRate / 12) - adjustedMonthlySpending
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
