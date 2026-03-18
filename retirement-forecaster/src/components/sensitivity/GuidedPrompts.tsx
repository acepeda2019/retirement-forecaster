import { useInputStore } from '../../store/useInputStore'
import type { UserInputs } from '../../engine/types'

interface Prompt {
  label: string
  apply: (baseline: UserInputs) => Partial<UserInputs>
}

const PROMPTS: Prompt[] = [
  {
    label: 'What if I retire 5 years earlier?',
    apply: (b) => ({ retirementAge: b.retirementAge - 5 }),
  },
  {
    label: 'What if I increase contributions by $200/mo?',
    apply: (b) => ({ monthlyContribution: b.monthlyContribution + 200 }),
  },
  {
    label: 'What if the market only returns 5%?',
    apply: () => ({ growthRate: 0.05 }),
  },
  {
    label: 'What if I spend $1,000 less in retirement?',
    apply: (b) => ({ monthlySpendingInRetirement: Math.max(500, b.monthlySpendingInRetirement - 1000) }),
  },
]

export function GuidedPrompts() {
  const { baseline, setInputs, resetToBaseline } = useInputStore()

  const handlePrompt = (prompt: Prompt) => {
    const overrides = prompt.apply(baseline)
    setInputs({ ...baseline, ...overrides })
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Not sure where to start?</h3>
      <p className="text-sm text-gray-500 mb-4">Try one of these common questions:</p>
      <div className="flex flex-wrap gap-2">
        {PROMPTS.map(p => (
          <button
            key={p.label}
            onClick={() => handlePrompt(p)}
            className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm hover:bg-emerald-100 border border-emerald-200"
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={resetToBaseline}
          className="px-4 py-2 bg-gray-50 text-gray-600 rounded-full text-sm hover:bg-gray-100 border border-gray-200"
        >
          Reset to baseline
        </button>
      </div>
    </div>
  )
}
