import { useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import type { YearProjection } from '../../engine/types'
import { useUIStore } from '../../store/useUIStore'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

interface Props {
  projections: YearProjection[]
  retirementAge: number
}

export function PortfolioGrowthChart({ projections, retirementAge }: Props) {
  const showReal = useUIStore(s => s.showRealDollars)

  const data = useMemo(
    () =>
      projections.map(p => ({
        age: p.age,
        value: showReal ? p.balanceReal : p.balanceNominal,
        phase: p.phase,
      })),
    [projections, showReal]
  )

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Growth</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="age"
            tickFormatter={(v) => `${v}`}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickFormatter={formatCurrencyCompact}
            tick={{ fontSize: 12 }}
            width={60}
          />
          <Tooltip
            formatter={(value) => [formatCurrencyCompact(value as number), showReal ? 'Balance (today\'s $)' : 'Balance']}
            labelFormatter={(age) => formatAge(age as number)}
          />
          <ReferenceLine
            x={retirementAge}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: 'Retirement', position: 'top', fontSize: 11 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            fill="url(#colorGrowth)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
