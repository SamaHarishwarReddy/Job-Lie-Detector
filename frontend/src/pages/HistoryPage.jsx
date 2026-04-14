import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchHistory, clearHistory } from '../api.js'

const VERDICT_COLORS = {
  Trustworthy: { bar: 'bg-green-600',  text: 'text-verdict-trust' },
  Suspicious:  { bar: 'bg-amber-500',  text: 'text-verdict-suspicious' },
  Misleading:  { bar: 'bg-red-600',    text: 'text-verdict-misleading' },
  Deceptive:   { bar: 'bg-red-900',    text: 'text-verdict-deceptive' },
}

function ScoreMini({ score, verdict }) {
  const style = VERDICT_COLORS[verdict] || VERDICT_COLORS.Suspicious
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <div className="flex-1 h-1 bg-parchment-deeper rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${style.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`font-mono text-sm font-medium ${style.text} min-w-[28px] text-right`}>
        {score}
      </span>
    </div>
  )
}

export default function HistoryPage() {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    fetchHistory()
      .then(setHistory)
      .catch(() => setError('Could not load history — is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const handleClear = async () => {
    if (!window.confirm('Clear all history?')) return
    setClearing(true)
    try {
      await clearHistory()
      setHistory([])
    } catch {
      setError('Failed to clear history.')
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-up">
      <hr className="rule-line mb-4" />
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display italic text-2xl text-ink">Analysis history</h2>
        <div className="flex items-center gap-4">
          {history.length > 0 && (
            <button
              onClick={handleClear}
              disabled={clearing}
              className="font-mono text-[11px] tracking-wider text-ink/30 hover:text-accent underline transition-colors disabled:opacity-40"
            >
              {clearing ? 'Clearing…' : 'Clear all'}
            </button>
          )}
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section I</span>
        </div>
      </div>
      <hr className="rule-line mb-8" />

      {loading && (
        <div className="py-20 text-center">
          <p className="font-mono text-sm text-ink/30 animate-pulse">Loading history…</p>
        </div>
      )}

      {error && (
        <p className="font-mono text-xs text-accent py-8 text-center">{error}</p>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="py-20 text-center border border-ink/10">
          <p className="font-display italic text-2xl text-ink/30 mb-3">No analyses yet</p>
          <p className="font-mono text-xs text-ink/30 mb-6">Run your first analysis to see results here</p>
          <button
            onClick={() => navigate('/')}
            className="font-mono text-xs tracking-wider underline text-ink/40 hover:text-ink transition-colors"
          >
            Go to analyser →
          </button>
        </div>
      )}

      {!loading && history.length > 0 && (
        <div className="border border-ink/10 divide-y divide-ink/8">
          {/* Header row */}
          <div className="grid grid-cols-12 px-4 py-2 bg-parchment-dark">
            <div className="col-span-7">
              <p className="font-mono text-[10px] tracking-widest uppercase text-ink/40">Listing preview</p>
            </div>
            <div className="col-span-3 text-right">
              <p className="font-mono text-[10px] tracking-widest uppercase text-ink/40">Score</p>
            </div>
            <div className="col-span-2 text-right">
              <p className="font-mono text-[10px] tracking-widest uppercase text-ink/40">Date</p>
            </div>
          </div>

          {history.map((item, i) => {
            const date = new Date(item.analyzed_at)
            const dateStr = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
            const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

            return (
              <div
                key={item.id}
                className="grid grid-cols-12 px-4 py-3 hover:bg-parchment-dark transition-colors group cursor-default"
              >
                <div className="col-span-7 pr-4 min-w-0">
                  {item.detected_title && (
                    <p className="font-sans text-xs font-medium text-ink mb-0.5 truncate">
                      {item.detected_title}
                    </p>
                  )}
                  <p className="font-mono text-[11px] text-ink/40 truncate leading-relaxed">
                    {item.text_preview}
                  </p>
                </div>

                <div className="col-span-3 flex flex-col justify-center items-end gap-1">
                  <ScoreMini score={item.honesty_score} verdict={item.verdict} />
                  <span className={`font-mono text-[10px] uppercase tracking-wider
                    ${VERDICT_COLORS[item.verdict]?.text || 'text-ink/40'}`}
                  >
                    {item.verdict}
                  </span>
                </div>

                <div className="col-span-2 flex flex-col items-end justify-center">
                  <span className="font-mono text-[11px] text-ink/50">{dateStr}</span>
                  <span className="font-mono text-[10px] text-ink/25">{timeStr}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Stats row */}
      {history.length > 0 && (
        <div className="mt-6 grid grid-cols-4 gap-3">
          {[
            { label: 'Total', value: history.length },
            { label: 'Trustworthy', value: history.filter(h => h.verdict === 'Trustworthy').length },
            { label: 'Suspicious', value: history.filter(h => h.verdict === 'Suspicious').length },
            { label: 'Deceptive / Misleading', value: history.filter(h => ['Deceptive','Misleading'].includes(h.verdict)).length },
          ].map((s) => (
            <div key={s.label} className="border border-ink/10 p-3 text-center">
              <p className="font-display text-3xl text-ink">{s.value}</p>
              <p className="font-mono text-[10px] text-ink/30 mt-1 tracking-wider uppercase">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
