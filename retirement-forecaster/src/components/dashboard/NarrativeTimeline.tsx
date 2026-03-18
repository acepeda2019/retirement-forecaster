import { motion } from 'framer-motion'
import type { YearProjection } from '../../engine/types'
import { formatCurrencyCompact } from '../../utils/formatters'
import { useUIStore } from '../../store/useUIStore'
import { MILESTONE_THRESHOLDS } from '../../utils/constants'

interface Props {
  projections: YearProjection[]
  retirementAge: number
  currentAge: number
}

interface Milestone {
  age: number
  message: string
}

export function NarrativeTimeline({ projections, retirementAge, currentAge }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const milestones: Milestone[] = []

  // Dollar threshold milestones ($100K, $500K, $1M)
  for (const threshold of MILESTONE_THRESHOLDS) {
    const crossed = projections.find(p => {
      const value = showReal ? p.balanceReal : p.balanceNominal
      return value >= threshold && p.phase === 'accumulation'
    })
    if (crossed) {
      const label = threshold >= 1_000_000
        ? 'Your future self just became a millionaire!'
        : `You've hit ${formatCurrencyCompact(threshold)}!`
      milestones.push({ age: crossed.age, message: label })
    }
  }

  // Age milestones
  const ages = [30, 40, 50, retirementAge]
  for (const age of ages) {
    const point = projections.find(p => p.age === age)
    if (point && age > currentAge) {
      const value = showReal ? point.balanceReal : point.balanceNominal
      if (age === retirementAge) {
        milestones.push({ age, message: `At retirement (${age}), you'll have ${formatCurrencyCompact(value)}.` })
      } else {
        milestones.push({ age, message: `By ${age}, you'll have ${formatCurrencyCompact(value)}.` })
      }
    }
  }

  // Crossover milestone: growth > contributions
  const crossover = projections.find(p => p.totalGrowth > p.totalContributions && p.phase === 'accumulation')
  if (crossover) {
    milestones.push({
      age: crossover.age,
      message: `By ${crossover.age}, your investments will have earned more than you've contributed. Compound interest at work!`,
    })
  }

  milestones.sort((a, b) => a.age - b.age)

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Story</h3>
      <div className="space-y-4">
        {milestones.map((m, i) => (
          <motion.div
            key={m.age}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex gap-3 items-start"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
              {m.age}
            </div>
            <p className="text-sm text-gray-700 pt-1">{m.message}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
