import { useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useInputStore } from '../../store/useInputStore'
import { useUIStore } from '../../store/useUIStore'
import { SliderInput } from '../shared/SliderInput'
import { INPUT_RANGES } from '../../engine/types'
import { calculateProjection } from '../../engine/projections'
import { formatCurrencyCompact, formatAge } from '../../utils/formatters'

export function SliderExplorer() {
  const { inputs, setInput, baseline } = useInputStore()
  const showReal = useUIStore(s => s.showRealDollars)

  const result = useMemo(() => calculateProjection(inputs), [inputs])
  const baselineResult = useMemo(() => calculateProjection(baseline), [baseline])

  const balanceDiff = result.retirementBalance - baselineResult.retirementBalance
  const yearsDiff = result.yearsMoneyLasts - baselineResult.yearsMoneyLasts

  const chartData = result.projections.map(p => ({
    age: p.age,
    value: showReal ? p.balanceReal : p.balanceNominal,
  }))

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Preview</h3>
        {balanceDiff !== 0 && (
          <p className={`text-sm mb-3 ${balanceDiff > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {balanceDiff > 0 ? '+' : ''}{formatCurrencyCompact(balanceDiff)} at retirement
            {yearsDiff !== 0 && ` | ${yearsDiff > 0 ? '+' : ''}${yearsDiff} years of runway`}
          </p>
        )}
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <XAxis dataKey="age" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} width={55} />
            <Tooltip
              formatter={(v) => [formatCurrencyCompact(v as number), 'Balance']}
              labelFormatter={(a) => formatAge(a as number)}
            />
            <ReferenceLine x={inputs.retirementAge} stroke="#f59e0b" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="value" stroke="#10b981" fill="#d1fae5" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Adjust Variables</h3>
        <SliderInput
          label="Retirement age"
          value={inputs.retirementAge}
          min={inputs.currentAge + 1}
          max={INPUT_RANGES.retirementAge.max}
          step={1}
          onChange={(v) => setInput('retirementAge', v)}
        />
        <SliderInput
          label="Monthly contribution"
          value={inputs.monthlyContribution}
          {...INPUT_RANGES.monthlyContribution}
          onChange={(v) => setInput('monthlyContribution', v)}
          format="currency"
        />
        <SliderInput
          label="Growth rate"
          value={inputs.growthRate}
          {...INPUT_RANGES.growthRate}
          onChange={(v) => setInput('growthRate', v)}
          format="percentage"
        />
        <SliderInput
          label="Salary growth"
          value={inputs.salaryGrowthRate}
          {...INPUT_RANGES.salaryGrowthRate}
          onChange={(v) => setInput('salaryGrowthRate', v)}
          format="percentage"
        />
        <SliderInput
          label="Retirement spending"
          value={inputs.monthlySpendingInRetirement}
          {...INPUT_RANGES.monthlySpendingInRetirement}
          onChange={(v) => setInput('monthlySpendingInRetirement', v)}
          format="currency"
        />
      </div>
    </div>
  )
}
