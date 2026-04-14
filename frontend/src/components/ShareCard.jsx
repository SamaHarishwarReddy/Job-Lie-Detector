const VERDICT_BORDER = { Trustworthy: 'border-green-600', Suspicious: 'border-amber-500', Misleading: 'border-red-500', Deceptive: 'border-red-900' }
const VERDICT_TEXT   = { Trustworthy: 'text-green-800',   Suspicious: 'text-amber-800',   Misleading: 'text-red-700',   Deceptive: 'text-red-900' }
export default function ShareCard({ result, detectedTitle }) {
  const { honesty_score, verdict, breakdown, flag_counts, analyzed_at } = result
  const date = new Date(analyzed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const handleCopy = () => {
    const lines = [
      'Job Listing Lie Detector',
      detectedTitle ? `Role: ${detectedTitle}` : '',
      `Honesty score: ${honesty_score}/100 — ${verdict}`,
      '',
      'Breakdown:',
      ...breakdown.map(b => `  ${b.label}: ${b.score}/100`),
      '',
      `Analysed: ${date}`,
    ].filter(Boolean).join('\n')
    navigator.clipboard.writeText(lines).catch(() => {})
  }
  return (
    <div>
      <div className={`border-2 ${VERDICT_BORDER[verdict] || 'border-ink/20'} p-5 bg-parchment`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-ink/30 mb-1">Lie Detector</p>
            {detectedTitle && <p className="font-sans text-sm font-medium text-ink truncate max-w-[200px]">{detectedTitle}</p>}
          </div>
          <div className="text-right flex-shrink-0">
            <p className={`font-display text-4xl leading-none ${VERDICT_TEXT[verdict]}`}>{honesty_score}</p>
            <p className="font-mono text-[10px] text-ink/30 mt-0.5">/ 100</p>
          </div>
        </div>
        <div className={`font-mono text-sm tracking-[0.1em] uppercase font-medium ${VERDICT_TEXT[verdict]} mb-4`}>{verdict}</div>
        <div className="space-y-2">
          {breakdown.map(b => (
            <div key={b.label} className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-ink/40 w-32 truncate">{b.label}</span>
              <div className="flex-1 h-1 bg-parchment-deeper rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-ink/40" style={{ width: `${b.score}%` }} />
              </div>
              <span className="font-mono text-[10px] text-ink/50 w-6 text-right">{b.score}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-3 border-t border-ink/10 flex items-center justify-between">
          <p className="font-mono text-[10px] text-ink/25">{date}</p>
        </div>
      </div>
      <button onClick={handleCopy} className="mt-2 w-full py-2 border border-ink/15 font-mono text-[11px] tracking-wider uppercase text-ink/40 hover:border-ink/40 hover:text-ink transition-all">
        Copy summary to clipboard
      </button>
    </div>
  )
}
