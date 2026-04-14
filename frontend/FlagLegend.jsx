const LEGEND = [
  { dot: 'bg-amber-400',  label: 'Vague language' },
  { dot: 'bg-red-500',    label: 'Manipulation' },
  { dot: 'bg-red-600',    label: 'Red flag' },
  { dot: 'bg-orange-400', label: 'Salary issue' },
  { dot: 'bg-amber-700',  label: 'Title mismatch' },
  { dot: 'bg-green-500',  label: 'Positive signal' },
]

export default function FlagLegend() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {LEGEND.map(({ dot, label }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${dot}`} />
          <span className="font-mono text-[10px] tracking-wider text-ink/50 uppercase">
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
