import { useEffect, useRef } from 'react'
function scoreColor(score) {
  if (score >= 80) return '#1a6b3c'
  if (score >= 60) return '#8b5a00'
  if (score >= 40) return '#c8382a'
  return '#4a0808'
}
export default function BreakdownBar({ label, score, weight, summary, delay = 0 }) {
  const barRef = useRef(null)
  useEffect(() => {
    const el = barRef.current
    if (!el) return
    el.style.width = '0%'
    const t = setTimeout(() => {
      el.style.transition = 'width 0.9s cubic-bezier(0.4,0,0.2,1)'
      el.style.width = `${score}%`
    }, delay)
    return () => clearTimeout(t)
  }, [score, delay])
  const color = scoreColor(score)
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="font-sans text-sm text-ink/80">{label}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-ink/30 uppercase tracking-wider">{Math.round(weight * 100)}% weight</span>
          <span className="font-mono text-sm font-medium" style={{ color }}>{score}</span>
        </div>
      </div>
      <div className="relative h-1.5 bg-parchment-deeper rounded-full overflow-hidden">
        <div ref={barRef} className="absolute inset-y-0 left-0 rounded-full" style={{ backgroundColor: color, width: 0 }} />
      </div>
      {summary && <p className="mt-1 font-mono text-[11px] text-ink/40 leading-relaxed">{summary}</p>}
    </div>
  )
}
