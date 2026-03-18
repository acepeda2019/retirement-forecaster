import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency, formatCurrencyCompact } from '../../utils/formatters'

interface Props {
  totalContributions: number
  totalGrowth: number
}

const COLORS = ['#6ee7b7', '#10b981']

export function ContributionBreakdown({ totalContributions, totalGrowth }: Props) {
  const data = [
    { name: 'Your Contributions', value: totalContributions },
    { name: 'Investment Growth', value: totalGrowth },
  ]

  const growthPercentage = totalGrowth / (totalContributions + totalGrowth) * 100

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Where Your Money Comes From</h3>
      <p className="text-sm text-gray-500 mb-4">
        {growthPercentage.toFixed(0)}% of your retirement balance is from investment growth — money your money made for you.
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            dataKey="value"
            label={({ name, value }) => `${name}: ${formatCurrencyCompact(value)}`}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value as number)} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
