import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import ScoreRing from '../components/ScoreRing.jsx'
import BreakdownBar from '../components/BreakdownBar.jsx'
import AnnotatedText from '../components/AnnotatedText.jsx'
import FlagLegend from '../components/FlagLegend.jsx'
import ScoreRadar from '../components/ScoreRadar.jsx'
import ShareCard from '../components/ShareCard.jsx'

const VERDICT_ADVICE = {
  Trustworthy: "This listing appears specific and transparent. The salary is clear and responsibilities are well-defined. Proceed with confidence — but always verify claims in the interview.",
  Suspicious:  "Some red flags detected. Ask direct questions about work hours, team size, and growth paths. Don't accept vague promises as answers.",
  Misleading:  "Multiple red flags. This listing likely overpromises. Get written clarity on salary, responsibilities, and culture before investing time in the process.",
  Deceptive:   "Serious concerns. Strong signs of manipulation or dishonesty. We recommend skipping this one — or entering with your eyes wide open and every detail in writing.",
}

function StatCard({ label, value, sub }) {
  return (
    <div className="border border-ink/10 p-4 bg-parchment">
      <p className="font-mono text-[10px] tracking-widest text-ink/40 uppercase mb-1">{label}</p>
      <p className="font-display text-3xl text-ink leading-none">{value}</p>
      {sub && <p className="font-mono text-[10px] text-ink/30 mt-1">{sub}</p>}
    </div>
  )
}

export default function ResultsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [tab, setTab] = useState('annotated')  // 'annotated' | 'plain'

  const { result, text } = location.state || {}

  if (!result) {
    return (
      <div className="text-center py-24">
        <p className="font-mono text-sm text-ink/40">No results to display.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 font-mono text-xs tracking-wider underline text-ink/50 hover:text-ink"
        >
          ← Back to analyser
        </button>
      </div>
    )
  }

  const { honesty_score, verdict, breakdown, flags, flag_counts, detected_title,
          responsibility_count, bert_model_used, elapsed_ms } = result

  const negativeFlags = flags.filter((f) => f.category !== 'positive_signal' && f.category !== 'salary_good')
  const positiveFlags = flags.filter((f) => f.category === 'positive_signal' || f.category === 'salary_good')

  return (
    <div className="max-w-4xl mx-auto animate-fade-up space-y-10">

      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="font-mono text-xs tracking-wider text-ink/40 hover:text-ink transition-colors"
      >
        ← New analysis
      </button>

      {/* ── SECTION 1: Verdict ─────────────────────── */}
      <section>
        <hr className="rule-line mb-4" />
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display italic text-2xl text-ink">Verdict</h2>
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section I</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Ring */}
          <div className="flex justify-center md:justify-start">
            <ScoreRing score={honesty_score} verdict={verdict} />
          </div>

          {/* Advice + meta */}
          <div className="md:col-span-2 space-y-4">
            <p className="font-sans text-base leading-relaxed text-ink/80">
              {VERDICT_ADVICE[verdict]}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Flags found" value={negativeFlags.length} sub="issues detected" />
              <StatCard label="Positives" value={positiveFlags.length} sub="good signals" />
              <StatCard label="Responsibilities" value={responsibility_count || '—'} sub="bullet points" />
              <StatCard label="Analysed in" value={`${elapsed_ms}ms`} sub={bert_model_used ? 'BERT + heuristics' : 'Heuristic mode'} />
            </div>
            {detected_title && (
              <p className="font-mono text-[11px] text-ink/40">
                Detected title: <span className="text-ink/70">{detected_title}</span>
              </p>
            )}
          </div>
        </div>
        <hr className="rule-line mt-6" />
      </section>

      {/* ── SECTION 2: Score breakdown ─────────────── */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display italic text-2xl text-ink">Score breakdown</h2>
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section II</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-0 border border-ink/10">
          {/* Bars — 3 cols */}
          <div className="md:col-span-3 p-6 space-y-5 border-b md:border-b-0 md:border-r border-ink/10">
            {breakdown.map((item, i) => (
              <BreakdownBar
                key={item.label}
                label={item.label}
                score={item.score}
                weight={item.weight}
                summary={item.summary}
                delay={i * 120}
              />
            ))}
          </div>
          {/* Radar — 2 cols */}
          <div className="md:col-span-2 flex flex-col">
            <div className="flex-1 flex items-center justify-center p-4">
              <ScoreRadar breakdown={breakdown} verdict={verdict} />
            </div>
            <div className="border-t border-ink/10 p-4">
              <ShareCard result={result} detectedTitle={detected_title} />
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: Flagged phrases list ────────── */}
      {negativeFlags.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display italic text-2xl text-ink">
              {negativeFlags.length} flagged phrase{negativeFlags.length !== 1 ? 's' : ''}
            </h2>
            <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section III</span>
          </div>

          <div className="divide-y divide-ink/8 border border-ink/10">
            {negativeFlags.slice(0, 20).map((flag, i) => (
              <div key={i} className="flex gap-4 px-4 py-3 hover:bg-parchment-dark transition-colors">
                <span className="font-mono text-[10px] text-ink/25 mt-0.5 w-5 flex-shrink-0">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-mono text-xs text-ink break-words">
                    "{flag.phrase}"
                  </p>
                  <p className="font-sans text-[11px] text-ink/50 mt-0.5 leading-relaxed">
                    {flag.reason}
                  </p>
                  <span className={`mt-1 inline-block font-mono text-[9px] tracking-wider uppercase px-1.5 py-0.5
                    ${flag.severity === 'serious' ? 'bg-red-100 text-red-700' :
                      flag.severity === 'moderate' ? 'bg-amber-100 text-amber-700' :
                      flag.severity === 'minor' ? 'bg-parchment-dark text-ink/50' :
                      flag.category === 'vague' ? 'bg-amber-50 text-amber-700' :
                      flag.category === 'manipulation' ? 'bg-red-50 text-red-700' :
                      'bg-parchment-dark text-ink/40'
                    }`}
                  >
                    {flag.severity || flag.category.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
            {negativeFlags.length > 20 && (
              <div className="px-4 py-3 text-center">
                <p className="font-mono text-[11px] text-ink/30">
                  + {negativeFlags.length - 20} more flags not shown
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── SECTION 4: Annotated text ──────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display italic text-2xl text-ink">Full listing</h2>
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section IV</span>
        </div>

        {/* Tab toggle */}
        <div className="flex gap-0 mb-4 border border-ink/15 w-fit">
          {[['annotated', 'Annotated view'], ['plain', 'Plain text']].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2 font-mono text-[11px] tracking-wider uppercase transition-colors
                ${tab === key ? 'bg-ink text-parchment' : 'bg-parchment text-ink/50 hover:text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'annotated' && (
          <>
            <div className="mb-3">
              <FlagLegend />
              <p className="font-mono text-[10px] text-ink/30 mt-2">Hover any highlighted phrase to see why it was flagged.</p>
            </div>
          </>
        )}

        <div className="border border-ink/10 p-6 bg-parchment max-h-[600px] overflow-y-auto">
          {tab === 'annotated' ? (
            <AnnotatedText text={text} flags={flags} />
          ) : (
            <pre className="font-sans text-sm leading-relaxed text-ink/75 whitespace-pre-wrap break-words">
              {text}
            </pre>
          )}
        </div>
      </section>

      {/* ── SECTION 5: Positive signals ────────────── */}
      {positiveFlags.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display italic text-2xl text-ink">Positive signals</h2>
            <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section V</span>
          </div>
          <div className="divide-y divide-ink/8 border border-ink/10">
            {positiveFlags.map((flag, i) => (
              <div key={i} className="flex gap-4 px-4 py-3">
                <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="font-mono text-xs text-ink">"{flag.phrase}"</p>
                  <p className="font-sans text-[11px] text-ink/50 mt-0.5">{flag.reason}</p>
                </div>
              </div>
            ))}
          </div>
          <hr className="rule-line mt-8" />
        </section>
      )}

      {/* CTA */}
      <div className="text-center pb-6">
        <button
          onClick={() => navigate('/')}
          className="px-8 py-3 border border-ink/30 font-mono text-xs tracking-[0.15em] uppercase text-ink/60 hover:bg-ink hover:text-parchment transition-all"
        >
          Analyse another listing →
        </button>
      </div>
    </div>
  )
}
