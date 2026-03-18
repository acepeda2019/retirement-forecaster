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
