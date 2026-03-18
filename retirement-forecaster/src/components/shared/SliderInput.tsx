import { formatCurrency, formatPercentage } from '../../utils/formatters'

interface SliderInputProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  format?: 'currency' | 'percentage' | 'integer'
  tooltip?: string
}

export function SliderInput({
  label, value, min, max, step, onChange, format = 'integer', tooltip,
}: SliderInputProps) {
  const displayValue =
    format === 'currency'
      ? formatCurrency(value)
      : format === 'percentage'
        ? formatPercentage(value)
        : String(value)

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {tooltip && <ConceptTooltipInline text={tooltip} />}
        </label>
        <span className="text-sm font-semibold text-gray-900">{displayValue}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        aria-label={`${label}: ${displayValue}`}
      />
    </div>
  )
}

function ConceptTooltipInline({ text }: { text: string }) {
  return (
    <span className="relative group ml-1 inline-flex">
      <button
        className="w-4 h-4 rounded-full bg-gray-300 text-gray-600 text-xs flex items-center justify-center"
        aria-label="More info"
        type="button"
      >
        ?
      </button>
      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-3 py-2 w-56 z-10">
        {text}
      </span>
    </span>
  )
}
