import { useMemo, useState } from 'react'
const CATEGORY_META = {
  vague:          { label: 'Vague language',      dot: 'bg-amber-400',  highlight: 'rgba(251,191,36,0.25)',  underline: 'rgba(251,191,36,0.8)' },
  manipulation:   { label: 'Manipulation tactic', dot: 'bg-red-500',    highlight: 'rgba(239,68,68,0.15)',   underline: 'rgba(239,68,68,0.7)' },
  red_flag:       { label: 'Red flag',            dot: 'bg-red-600',    highlight: 'rgba(200,56,42,0.12)',   underline: 'rgba(200,56,42,0.75)' },
  salary_vague:   { label: 'Vague salary',        dot: 'bg-orange-400', highlight: 'rgba(249,115,22,0.15)',  underline: 'rgba(249,115,22,0.7)' },
  salary_missing: { label: 'Salary missing',      dot: 'bg-orange-600', highlight: 'rgba(234,88,12,0.15)',   underline: 'rgba(234,88,12,0.7)' },
  salary_partial: { label: 'Partial salary',      dot: 'bg-amber-500',  highlight: 'rgba(245,158,11,0.15)',  underline: 'rgba(245,158,11,0.7)' },
  salary_good:    { label: 'Salary stated',       dot: 'bg-green-500',  highlight: 'rgba(26,107,60,0.15)',   underline: 'rgba(26,107,60,0.7)' },
  title_mismatch: { label: 'Title mismatch',      dot: 'bg-amber-700',  highlight: 'rgba(139,90,0,0.12)',    underline: 'rgba(139,90,0,0.6)' },
  scope_creep:    { label: 'Scope creep',         dot: 'bg-amber-700',  highlight: 'rgba(139,90,0,0.12)',    underline: 'rgba(139,90,0,0.6)' },
  positive_signal:{ label: 'Positive signal',     dot: 'bg-green-500',  highlight: 'rgba(26,107,60,0.12)',   underline: 'rgba(26,107,60,0.6)' },
}
function buildSegments(text, flags) {
  const valid = flags.filter(f => f.phrase && f.phrase.length > 0 && f.start >= 0 && f.end > f.start).sort((a,b) => a.start - b.start)
  const segments = []
  let cursor = 0
  for (const flag of valid) {
    if (flag.start < cursor) continue
    if (flag.start > cursor) segments.push({ type: 'plain', text: text.slice(cursor, flag.start) })
    segments.push({ type: 'flag', text: text.slice(flag.start, flag.end), flag })
    cursor = flag.end
  }
  if (cursor < text.length) segments.push({ type: 'plain', text: text.slice(cursor) })
  return segments
}
function Tooltip({ flag }) {
  const meta = CATEGORY_META[flag.category] || CATEGORY_META.vague
  return (
    <div className="absolute z-50 bottom-full left-0 mb-2 w-72 pointer-events-none">
      <div className="bg-ink text-parchment rounded p-3 shadow-xl text-left">
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${meta.dot}`} />
          <span className="font-mono text-[10px] tracking-wider uppercase text-parchment/60">{meta.label}</span>
        </div>
        <p className="font-sans text-xs leading-relaxed text-parchment/90">{flag.reason}</p>
        {flag.severity && (
          <span className={`mt-2 inline-block font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded
            ${flag.severity === 'serious' ? 'bg-red-800 text-red-200' : flag.severity === 'moderate' ? 'bg-amber-800 text-amber-200' : 'bg-ink-muted text-parchment/50'}`}>
            {flag.severity}
          </span>
        )}
      </div>
      <div className="w-2 h-2 bg-ink rotate-45 ml-3 -mt-1" />
    </div>
  )
}
function FlagSpan({ segment }) {
  const [hover, setHover] = useState(false)
  const meta = CATEGORY_META[segment.flag.category] || CATEGORY_META.vague
  return (
    <span className="relative inline" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <span style={{ backgroundColor: meta.highlight, borderBottom: `2px solid ${meta.underline}`, borderRadius: '2px', cursor: 'help' }}>
        {segment.text}
      </span>
      {hover && <Tooltip flag={segment.flag} />}
    </span>
  )
}
export default function AnnotatedText({ text, flags }) {
  const segments = useMemo(() => buildSegments(text, flags), [text, flags])
  return (
    <div className="font-sans text-sm leading-relaxed text-ink/80 whitespace-pre-wrap break-words">
      {segments.map((seg, i) => seg.type === 'flag' ? <FlagSpan key={i} segment={seg} /> : <span key={i}>{seg.text}</span>)}
    </div>
  )
}
