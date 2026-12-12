interface SliderProps {
  value: number
  min: number
  max: number
  step?: number
  onChange: (val: number) => void
  label?: string
  displayValue?: string
}

export default function Slider({ value, min, max, step = 1, onChange, label, displayValue }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <div className="flex justify-between items-center">
          <span className="font-medium text-navy">{label}</span>
          {displayValue && <span className="text-sm font-semibold text-[#3979E8]">{displayValue}</span>}
        </div>
      )}
      <div className="relative h-2 bg-gray-200 rounded-full">
        <div
          className="absolute top-0 left-0 h-2 bg-[#3979E8] rounded-full"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-2"
          aria-label={label}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#3979E8] rounded-full shadow"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  )
}
