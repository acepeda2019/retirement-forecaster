import { create } from 'zustand'
import type { UserInputs } from '../engine/types'
import { INPUT_DEFAULTS } from '../engine/types'

interface InputState {
  inputs: UserInputs
  baseline: UserInputs
  hasCompletedOnboarding: boolean
  setInput: <K extends keyof UserInputs>(key: K, value: UserInputs[K]) => void
  setInputs: (partial: Partial<UserInputs>) => void
  completeOnboarding: () => void
  resetToBaseline: () => void
}

export const useInputStore = create<InputState>((set) => ({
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
