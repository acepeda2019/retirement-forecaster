import { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useScenarioStore } from '../../store/useScenarioStore'
import { useUIStore } from '../../store/useUIStore'
import { runScenarios } from '../../engine/sensitivity'
import { SliderExplorer } from './SliderExplorer'
import { ScenarioManager } from './ScenarioManager'
import { ComparisonChart } from './ComparisonChart'
import { ComparisonTable } from './ComparisonTable'
import { GuidedPrompts } from './GuidedPrompts'

export function SensitivityPage() {
  const scenarios = useScenarioStore(s => s.scenarios)
  const navigate = useNavigate()
  const earnBadge = useUIStore(s => s.earnBadge)

  useEffect(() => {
    if (scenarios.length >= 1) earnBadge('scenarioExplorer')
    if (scenarios.length >= 3) earnBadge('sensitivityPro')
  }, [scenarios.length])

  const scenarioResults = useMemo(
    () => (scenarios.length > 0 ? runScenarios(scenarios) : []),
    [scenarios]
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Sensitivity Lab</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-4 py-1.5"
          >
            Back to Dashboard
          </button>
        </div>

        <GuidedPrompts />

        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <SliderExplorer />
          <div className="space-y-6">
            <ScenarioManager />
            {scenarioResults.length > 0 && (
              <>
                <ComparisonChart results={scenarioResults} />
                <ComparisonTable results={scenarioResults} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
