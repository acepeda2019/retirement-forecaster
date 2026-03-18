import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useUIStore } from '../../store/useUIStore'
import type { ScenarioResult } from '../../engine/types'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

interface Props {
  results: ScenarioResult[]
}

export function ComparisonChart({ results }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const data = useMemo(() => {
    if (results.length === 0) return []
    const maxAge = Math.max(...results.flatMap(r => r.result.projections.map(p => p.age)))
    const minAge = Math.min(...results.flatMap(r => r.result.projections.map(p => p.age)))

    const byAge: Record<number, Record<string, number>> = {}

    for (let age = minAge; age <= maxAge; age++) {
      byAge[age] = { age }
    }

    for (const sr of results) {
      for (const p of sr.result.projections) {
        if (byAge[p.age]) {
          byAge[p.age][sr.scenario.name] = showReal ? p.balanceReal : p.balanceNominal
        }
      }
    }

    return Object.values(byAge).sort((a, b) => a['age'] - b['age'])
  }, [results, showReal])

  if (results.length === 0) return null

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Scenario Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis dataKey="age" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} width={55} />
          <Tooltip
            formatter={(v) => formatCurrencyCompact(v as number)}
            labelFormatter={(a) => formatAge(a as number)}
          />
          <Legend />
          {results.map((sr, i) => (
            <Line
              key={sr.scenario.id}
              type="monotone"
              dataKey={sr.scenario.name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
