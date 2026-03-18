import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInputStore } from '../../store/useInputStore'
import { useUIStore } from '../../store/useUIStore'
import { calculateProjection } from '../../engine/projections'
import { PortfolioGrowthChart } from './PortfolioGrowthChart'
import { ContributionBreakdown } from './ContributionBreakdown'
import { NarrativeTimeline } from './NarrativeTimeline'
import { RetirementRunway } from './RetirementRunway'

export function DashboardPage() {
  const inputs = useInputStore(s => s.inputs)
  const { showRealDollars, toggleDollarMode } = useUIStore()
  const navigate = useNavigate()

  const result = useMemo(() => calculateProjection(inputs), [inputs])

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
    </div>
  )
}
