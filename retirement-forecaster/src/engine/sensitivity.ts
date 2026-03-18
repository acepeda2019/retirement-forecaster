import type { UserInputs, ScenarioInput, ScenarioResult } from './types'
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
