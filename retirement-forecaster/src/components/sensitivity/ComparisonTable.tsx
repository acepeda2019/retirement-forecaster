import type { ScenarioResult } from '../../engine/types'
import { formatCurrency } from '../../utils/formatters'

interface Props {
  results: ScenarioResult[]
}

export function ComparisonTable({ results }: Props) {
  if (results.length === 0) return null

  const metrics = results.map(sr => ({
    name: sr.scenario.name,
    retirementAge: sr.scenario.inputs.retirementAge,
    totalSaved: sr.result.retirementBalance,
    yearsLasts: sr.result.yearsMoneyLasts,
    monthlyWithdrawal: sr.scenario.inputs.monthlySpendingInRetirement,
  }))

  const bestSaved = Math.max(...metrics.map(m => m.totalSaved))
  const bestYears = Math.max(...metrics.map(m => m.yearsLasts))

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 overflow-x-auto">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Side-by-Side</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 text-gray-500 font-medium">Scenario</th>
            <th className="text-right py-2 text-gray-500 font-medium">Retire At</th>
            <th className="text-right py-2 text-gray-500 font-medium">Total Saved</th>
            <th className="text-right py-2 text-gray-500 font-medium">Years Lasts</th>
            <th className="text-right py-2 text-gray-500 font-medium">Monthly Withdrawal</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map(m => (
            <tr key={m.name} className="border-b border-gray-100">
              <td className="py-2 font-medium text-gray-800">{m.name}</td>
              <td className="py-2 text-right">{m.retirementAge}</td>
              <td className={`py-2 text-right ${m.totalSaved === bestSaved ? 'text-emerald-600 font-semibold' : ''}`}>
                {formatCurrency(m.totalSaved)}
              </td>
              <td className={`py-2 text-right ${m.yearsLasts === bestYears ? 'text-emerald-600 font-semibold' : ''}`}>
                {m.yearsLasts}
              </td>
              <td className="py-2 text-right">{formatCurrency(m.monthlyWithdrawal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
