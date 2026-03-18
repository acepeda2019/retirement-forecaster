import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { CurrencyInput } from '../shared/CurrencyInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourInvestments() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout>
      <CurrencyInput
        label="Current savings & investments"
        value={inputs.currentSavings}
        onChange={(v) => setInput('currentSavings', v)}
        max={INPUT_RANGES.currentSavings.max}
        tooltip="The total value of your retirement accounts, brokerage accounts, and savings."
      />
      <SliderInput
        label="Monthly contribution"
        value={inputs.monthlyContribution}
        {...INPUT_RANGES.monthlyContribution}
        onChange={(v) => setInput('monthlyContribution', v)}
        format="currency"
        tooltip="How much you invest each month. This includes 401k, IRA, and brokerage contributions."
      />
      <SliderInput
        label="Expected annual growth rate"
        value={inputs.growthRate}
        {...INPUT_RANGES.growthRate}
        onChange={(v) => setInput('growthRate', v)}
        format="percentage"
        tooltip="The average yearly return you expect from your investments. The S&P 500 has historically returned about 7% after inflation."
      />
      <SliderInput
        label="Expected inflation rate"
        value={inputs.inflationRate}
        {...INPUT_RANGES.inflationRate}
        onChange={(v) => setInput('inflationRate', v)}
        format="percentage"
        tooltip="How fast prices rise each year. Inflation erodes purchasing power — $1 today won't buy as much in 30 years. 3% is a common estimate."
      />
    </OnboardingLayout>
  )
}
