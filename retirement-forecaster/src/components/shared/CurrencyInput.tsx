import { useState, useEffect } from 'react'

interface CurrencyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  tooltip?: string
}

export function CurrencyInput({
  label, value, onChange, min = 0, max = 10000000, tooltip,
}: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(value.toLocaleString('en-US'))
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(value.toLocaleString('en-US'))
    }
  }, [value, isFocused])

  const handleBlur = () => {
    const parsed = Number(displayValue.replace(/[^0-9.-]/g, ''))
    const clamped = Math.min(max, Math.max(min, isNaN(parsed) ? 0 : parsed))
    onChange(clamped)
    setDisplayValue(clamped.toLocaleString('en-US'))
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={(e) => setDisplayValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => { setIsFocused(false); handleBlur() }}
          className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          aria-label={label}
        />
      </div>
    </div>
  )
}
