import { useState } from 'react'
import { useInputStore } from '../../store/useInputStore'
import { useScenarioStore } from '../../store/useScenarioStore'
import { MAX_SCENARIOS } from '../../utils/constants'

export function ScenarioManager() {
  const inputs = useInputStore(s => s.inputs)
  const { scenarios, addScenario, removeScenario } = useScenarioStore()
  const [name, setName] = useState('')

  const handleSave = () => {
    const scenarioName = name.trim() || `Scenario ${scenarios.length + 1}`
    const success = addScenario({
      id: crypto.randomUUID(),
      name: scenarioName,
      inputs: { ...inputs },
    })
    if (success) setName('')
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Saved Scenarios</h3>

      {scenarios.length < MAX_SCENARIOS && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Scenario name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
          >
            Save Current
          </button>
        </div>
      )}

      {scenarios.length === 0 ? (
        <p className="text-sm text-gray-400">No saved scenarios yet. Adjust sliders and save to compare.</p>
      ) : (
        <ul className="space-y-2">
          {scenarios.map(s => (
            <li key={s.id} className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2">
              <span className="text-sm font-medium text-gray-700">{s.name}</span>
              <button
                onClick={() => removeScenario(s.id)}
                className="text-xs text-red-400 hover:text-red-600"
                aria-label={`Remove ${s.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {scenarios.length >= MAX_SCENARIOS && (
        <p className="text-xs text-gray-400 mt-2">Maximum {MAX_SCENARIOS} scenarios. Remove one to add more.</p>
      )}
    </div>
  )
}
