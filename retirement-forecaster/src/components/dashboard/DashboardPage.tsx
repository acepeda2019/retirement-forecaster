import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInputStore } from '../../store/useInputStore'
import { useUIStore } from '../../store/useUIStore'
import { calculateProjection } from '../../engine/projections'
import { PortfolioGrowthChart } from './PortfolioGrowthChart'
import { ContributionBreakdown } from './ContributionBreakdown'
import { NarrativeTimeline } from './NarrativeTimeline'
import { RetirementRunway } from './RetirementRunway'
import { MilestoneToast } from '../shared/MilestoneToast'
import { DidYouKnow } from '../shared/DidYouKnow'
import { MILESTONE_THRESHOLDS } from '../../utils/constants'
import { formatPercentage } from '../../utils/formatters'

export function DashboardPage() {
  const inputs = useInputStore(s => s.inputs)
  const { showRealDollars, toggleDollarMode } = useUIStore()
  const navigate = useNavigate()

  const result = useMemo(() => calculateProjection(inputs), [inputs])

  const [activeMilestone, setActiveMilestone] = useState<number | null>(null)
  const shownMilestones = useRef(new Set<number>())
  const earnBadge = useUIStore(s => s.earnBadge)
  const hasCompletedOnboarding = useInputStore(s => s.hasCompletedOnboarding)

  useEffect(() => {
    if (hasCompletedOnboarding) earnBadge('portfolioPlanner')
  }, [hasCompletedOnboarding])

  useEffect(() => {
    // Iterate thresholds in descending order to find the highest crossed
    const sorted = [...MILESTONE_THRESHOLDS].sort((a, b) => b - a)
    for (const threshold of sorted) {
      if (result.retirementBalance >= threshold && !shownMilestones.current.has(threshold)) {
        shownMilestones.current.add(threshold)
        setActiveMilestone(threshold)
        break
      }
    }
  }, [result.retirementBalance])

  const isEmpty = inputs.currentSavings === 0 && inputs.monthlyContribution === 0

  if (isEmpty) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-xl font-semibold text-gray-800 mb-2">No data yet</p>
          <p className="text-gray-500 mb-6">
            Add a monthly contribution to see your retirement projection.
          </p>
          <button
            onClick={() => navigate('/onboarding/2')}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Set Up Investments
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {result.yearsMoneyLasts < 5 && !isEmpty && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-amber-800">
              At this rate, your savings would only last {result.yearsMoneyLasts} years in retirement.
              Try adjusting your plan in the Sensitivity Lab.
            </p>
          </div>
        )}

        <DidYouKnow />

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Your Retirement Plan</h1>
          <div className="flex gap-3 items-center">
            <button
              onClick={toggleDollarMode}
              className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-3 py-1"
            >
              {showRealDollars ? "Today's $" : 'Nominal $'}
            </button>
            <button
              onClick={() => navigate('/lab')}
              className="text-sm bg-emerald-600 text-white rounded-lg px-4 py-1.5 hover:bg-emerald-700"
            >
              Sensitivity Lab
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          <PortfolioGrowthChart
            projections={result.projections}
            retirementAge={inputs.retirementAge}
          />

          <div className="grid md:grid-cols-2 gap-6">
            <ContributionBreakdown
              totalContributions={result.totalContributions}
              totalGrowth={result.totalGrowth}
            />
            <RetirementRunway
              retirementAge={inputs.retirementAge}
              desiredEndAge={inputs.desiredEndAge}
              moneyRunsOutAge={result.moneyRunsOutAge}
              yearsMoneyLasts={result.yearsMoneyLasts}
            />
          </div>

          <NarrativeTimeline
            projections={result.projections}
            retirementAge={inputs.retirementAge}
            currentAge={inputs.currentAge}
          />

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-2 text-sm text-gray-600">
            <span>Retirement growth rate: <strong className="text-gray-800">{formatPercentage(result.drawdownRate)}</strong></span>
            <span className="relative group">
              <button className="w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-xs flex items-center justify-center" type="button" aria-label="About drawdown rate">?</button>
              <span className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-3 py-2 w-64 z-10">
                After retirement, your portfolio shifts to more conservative investments. This rate is 60% of your pre-retirement growth rate.
              </span>
            </span>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/onboarding/1')}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Edit Inputs
          </button>
        </div>
      </div>

      <MilestoneToast amount={activeMilestone} onDismiss={() => setActiveMilestone(null)} />
    </div>
  )
}
