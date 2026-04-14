import { useEffect, useRef } from 'react'
const VERDICTS = {
  Trustworthy: { color: '#1a6b3c', bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-800' },
  Suspicious:  { color: '#8b5a00', bg: 'bg-amber-50',  border: 'border-amber-200', text: 'text-amber-800' },
  Misleading:  { color: '#7a2020', bg: 'bg-red-50',    border: 'border-red-200',   text: 'text-red-800' },
  Deceptive:   { color: '#4a0808', bg: 'bg-red-100',   border: 'border-red-300',   text: 'text-red-900' },
}
const R = 54
const CIRC = 2 * Math.PI * R
export default function ScoreRing({ score, verdict, animate = true }) {
  const circleRef = useRef(null)
  const style = VERDICTS[verdict] || VERDICTS.Suspicious
  const offset = CIRC - (score / 100) * CIRC
  useEffect(() => {
    if (!circleRef.current || !animate) return
    const el = circleRef.current
    el.style.strokeDashoffset = CIRC
    requestAnimationFrame(() => {
      el.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)'
      el.style.strokeDashoffset = offset
    })
  }, [score, offset, animate])
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(58,55,51,0.12)" strokeWidth="10" />
          <circle ref={circleRef} cx="70" cy="70" r={R} fill="none" stroke={style.color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={animate ? CIRC : offset}
            transform="rotate(-90 70 70)" style={{ transition: animate ? undefined : 'none' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl leading-none text-ink">{score}</span>
          <span className="font-mono text-[10px] tracking-widest text-ink/40 uppercase mt-0.5">/ 100</span>
        </div>
      </div>
      <div className={`px-4 py-1.5 border-2 font-mono text-sm tracking-[0.15em] uppercase ${style.bg} ${style.border} ${style.text}`}>
        {verdict}
      </div>
    </div>
  )
}
