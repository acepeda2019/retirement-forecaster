import { useState } from 'react'

interface ConceptTooltipProps {
  term: string
  explanation: string
  children: React.ReactNode
}

export function ConceptTooltip({ term, explanation, children }: ConceptTooltipProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <span className="relative inline">
      {children}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="ml-1 w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 text-xs inline-flex items-center justify-center hover:bg-emerald-200"
        aria-label={`Learn about ${term}`}
        type="button"
      >
        ?
      </button>
      {isOpen && (
        <div className="absolute bottom-6 left-0 bg-white border border-gray-200 shadow-lg rounded-lg p-3 w-64 z-20">
          <p className="text-xs font-semibold text-emerald-700 mb-1">{term}</p>
          <p className="text-xs text-gray-600">{explanation}</p>
        </div>
      )}
    </span>
  )
}
