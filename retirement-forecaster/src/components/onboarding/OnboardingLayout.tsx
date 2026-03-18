import { useParams, useNavigate } from 'react-router-dom'
import { ProgressBar } from '../shared/ProgressBar'
import { useInputStore } from '../../store/useInputStore'

const CHAPTER_TITLES = ['Your Basics', 'Your Investments', 'Your Retirement']

export function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { step } = useParams<{ step: string }>()
  const currentStep = Number(step) || 1
  const navigate = useNavigate()
  const completeOnboarding = useInputStore(s => s.completeOnboarding)

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <ProgressBar currentStep={currentStep} totalSteps={3} />
        <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-2">
          {CHAPTER_TITLES[currentStep - 1]}
        </h1>
        <p className="text-gray-500 mb-6 text-sm">
          Chapter {currentStep} of 3
        </p>
        {children}
        <div className="flex justify-between mt-8">
          {currentStep > 1 && (
            <button
              onClick={() => navigate(`/onboarding/${currentStep - 1}`)}
              className="px-6 py-2 text-gray-600 hover:text-gray-900"
            >
              Back
            </button>
          )}
          <div />
          <button
            onClick={() => {
              if (currentStep < 3) {
                navigate(`/onboarding/${currentStep + 1}`)
              } else {
                completeOnboarding()
                navigate('/dashboard')
              }
            }}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
          >
            {currentStep < 3 ? 'Continue' : 'See Your Plan'}
          </button>
        </div>
      </div>
    </div>
  )
}
