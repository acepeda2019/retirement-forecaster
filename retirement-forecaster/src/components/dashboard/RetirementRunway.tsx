interface Props {
  retirementAge: number
  desiredEndAge: number
  moneyRunsOutAge: number | null
  yearsMoneyLasts: number
}

export function RetirementRunway({
  retirementAge,
  desiredEndAge,
  moneyRunsOutAge,
  yearsMoneyLasts: _yearsMoneyLasts,
}: Props) {
  const totalSpan = desiredEndAge - retirementAge
  const coveredSpan = moneyRunsOutAge ? moneyRunsOutAge - retirementAge : totalSpan
  const percentage = Math.min(100, (coveredSpan / totalSpan) * 100)
  const isFullyCovered = moneyRunsOutAge === null

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Retirement Runway</h3>
      <p className="text-sm text-gray-500 mb-4">
        {isFullyCovered
          ? `Your money lasts through age ${desiredEndAge}. You're on track for a comfortable retirement.`
          : `Your money would run out at age ${moneyRunsOutAge} — that's ${desiredEndAge - moneyRunsOutAge!} years short. Try adjusting your plan in the Sensitivity Lab.`}
      </p>
      <div className="relative">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Age {retirementAge}</span>
          <span>Age {desiredEndAge}</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isFullyCovered ? 'bg-emerald-500' : percentage > 60 ? 'bg-amber-400' : 'bg-red-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-emerald-600 font-medium">{coveredSpan} years covered</span>
          {!isFullyCovered && (
            <span className="text-red-500 font-medium">{desiredEndAge - moneyRunsOutAge!} year gap</span>
          )}
        </div>
      </div>
    </div>
  )
}
