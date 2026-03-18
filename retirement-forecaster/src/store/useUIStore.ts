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
