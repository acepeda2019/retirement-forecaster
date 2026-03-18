import { create } from 'zustand'
import type { ScenarioInput } from '../engine/types'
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
  addScenario: (scenario: ScenarioInput) => boolean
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
