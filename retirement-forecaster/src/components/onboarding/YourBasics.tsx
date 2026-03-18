import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { CurrencyInput } from '../shared/CurrencyInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourBasics() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout step={1}>
      <SliderInput
        label="Your current age"
        value={inputs.currentAge}
        {...INPUT_RANGES.currentAge}
        onChange={(v) => setInput('currentAge', v)}
      />
      <SliderInput
        label="When do you want to retire?"
        value={inputs.retirementAge}
        min={inputs.currentAge + 1}
        max={INPUT_RANGES.retirementAge.max}
        step={INPUT_RANGES.retirementAge.step}
        onChange={(v) => setInput('retirementAge', v)}
        tooltip="The age you plan to stop working and start living off your investments."
      />
      <CurrencyInput
        label="Annual income"
        value={inputs.annualIncome}
        onChange={(v) => setInput('annualIncome', v)}
        max={INPUT_RANGES.annualIncome.max}
        tooltip="Your current yearly earnings before taxes."
      />
      <SliderInput
        label="Expected salary growth per year"
        value={inputs.salaryGrowthRate}
        {...INPUT_RANGES.salaryGrowthRate}
        onChange={(v) => setInput('salaryGrowthRate', v)}
        format="percentage"
        tooltip="How much you expect your salary to increase each year. 3% is a typical estimate."
      />
    </OnboardingLayout>
  )
}
