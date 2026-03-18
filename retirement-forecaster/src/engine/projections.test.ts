import { describe, it, expect } from 'vitest'
import { calculateProjection } from './projections'
import type { UserInputs } from './types'
import { INPUT_DEFAULTS } from './types'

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
      expect(result.projections.length).toBe(71)
    })

    it('first year starts with current savings', () => {
      const result = calculateProjection(baseInputs)
      expect(result.projections[0].age).toBe(25)
      expect(result.projections[0].balanceNominal).toBeCloseTo(16700, 0)
    })

    it('marks accumulation years correctly', () => {
      const result = calculateProjection(baseInputs)
      const accumulationYears = result.projections.filter(p => p.phase === 'accumulation')
      expect(accumulationYears.length).toBe(40)
    })

    it('contributions grow by salary growth rate', () => {
      const result = calculateProjection(baseInputs)
      const year0 = result.projections[0]
      const year1 = result.projections[1]
      expect(year1.annualContribution).toBeCloseTo(
        year0.annualContribution * (1 + baseInputs.salaryGrowthRate), 0
      )
    })

    it('tracks total contributions vs total growth', () => {
      const result = calculateProjection(baseInputs)
      expect(result.totalContributions).toBeGreaterThan(0)
      expect(result.totalGrowth).toBeGreaterThan(0)
      // retirementBalance = totalContributions + totalGrowth + currentSavings
      expect(result.retirementBalance).toBeCloseTo(
        result.totalContributions + result.totalGrowth + baseInputs.currentSavings,
        -3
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
      expect(result.drawdownRate).toBeCloseTo(0.042)
    })

    it('marks drawdown years correctly', () => {
      const result = calculateProjection(baseInputs)
      const drawdownYears = result.projections.filter(p => p.phase === 'drawdown')
      expect(drawdownYears.length).toBe(31)
    })

    it('balance decreases during drawdown with high spending', () => {
      // Use higher spending so withdrawals exceed growth
      const highSpendInputs: UserInputs = {
        ...baseInputs,
        monthlySpendingInRetirement: 8000,
      }
      const result = calculateProjection(highSpendInputs)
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
