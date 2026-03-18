import { useInputStore } from '../../store/useInputStore'
import { SliderInput } from '../shared/SliderInput'
import { INPUT_RANGES } from '../../engine/types'
import { OnboardingLayout } from './OnboardingLayout'

export function YourRetirement() {
  const { inputs, setInput } = useInputStore()

  return (
    <OnboardingLayout step={3}>
      <SliderInput
        label="Monthly spending in retirement"
        value={inputs.monthlySpendingInRetirement}
        {...INPUT_RANGES.monthlySpendingInRetirement}
        onChange={(v) => setInput('monthlySpendingInRetirement', v)}
        format="currency"
        tooltip="How much you plan to spend per month in retirement, in today's dollars. Include housing, food, healthcare, travel — everything."
      />
      <SliderInput
        label="How long should your money last?"
        value={inputs.desiredEndAge}
        min={inputs.retirementAge + 1}
        max={INPUT_RANGES.desiredEndAge.max}
        step={INPUT_RANGES.desiredEndAge.step}
        onChange={(v) => setInput('desiredEndAge', v)}
        tooltip="Plan conservatively — many people live into their 90s. Running out of money at 85 when you live to 95 is a real risk."
      />
    </OnboardingLayout>
  )
}
