import { describe, it, expect } from 'vitest'
import { runScenarios, runSensitivityRange } from './sensitivity'
import type { UserInputs, ScenarioInput } from './types'
import { INPUT_DEFAULTS } from './types'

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
