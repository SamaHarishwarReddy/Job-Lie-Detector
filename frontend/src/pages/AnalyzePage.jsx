import { useState, useCallback } from 'react'
import { fetchDemoExamples } from '../api.js'
import { useAnalysis } from '../hooks/useAnalysis.js'
import LoadingOverlay from '../components/LoadingOverlay.jsx'

const PLACEHOLDER = `Paste any job listing here — title, responsibilities, requirements, salary, benefits…

The analyser will score it across 5 dimensions:
  · Vague language detection
  · Salary transparency
  · Tone & manipulation signals
  · Title vs. responsibilities match
  · Red flag keyword scan

Try a real job you're considering, or load one of our demo examples below.`

export default function AnalyzePage() {
  const { run, loading, error, setError, progress } = useAnalysis()
  const [text, setText] = useState('')
  const [loadingDemos, setLoadingDemos] = useState(false)
  const [demos, setDemos] = useState([])
  const [demosOpen, setDemosOpen] = useState(false)

  const handleAnalyze = useCallback(() => run(text), [run, text])

  const handleLoadDemos = useCallback(async () => {
    if (demos.length > 0) { setDemosOpen((o) => !o); return }
    setLoadingDemos(true)
    try {
      const data = await fetchDemoExamples()
      setDemos(data)
      setDemosOpen(true)
    } catch {
      setError('Could not load demos — is the backend running?')
    } finally {
      setLoadingDemos(false)
    }
  }, [demos])

  const charCount = text.length
  const tooShort = charCount > 0 && charCount < 50

  return (
    <div className="max-w-3xl mx-auto animate-fade-up">
      {loading && <LoadingOverlay progress={progress} />}
      {/* Section header */}
      <div className="mb-6">
        <hr className="rule-line mb-3" />
        <div className="flex items-center justify-between">
          <h2 className="font-display italic text-2xl text-ink">
            Submit a listing for analysis
          </h2>
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">
            Section I
          </span>
        </div>
        <hr className="rule-line mt-3" />
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setError(null) }}
          placeholder={PLACEHOLDER}
          rows={16}
          className="
            w-full resize-none bg-parchment border border-ink/20 rounded-none
            font-sans text-sm text-ink/80 leading-relaxed placeholder:text-ink/25
            px-5 py-4 focus:outline-none focus:border-ink/50
            transition-colors
          "
        />
        {/* Char counter */}
        <div className="absolute bottom-3 right-4">
          <span className={`font-mono text-[10px] tracking-wider ${tooShort ? 'text-accent' : 'text-ink/25'}`}>
            {charCount} chars
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="mt-2 font-mono text-xs text-accent tracking-wide">{error}</p>
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={handleAnalyze}
          disabled={loading || tooShort}
          className="
            relative px-8 py-3 bg-ink text-parchment font-mono text-sm
            tracking-[0.12em] uppercase transition-all
            hover:bg-ink-muted disabled:opacity-40 disabled:cursor-not-allowed
            active:scale-[0.98]
          "
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 border border-parchment/40 border-t-parchment rounded-full animate-spin" />
              Analysing…
            </span>
          ) : (
            'Run Analysis →'
          )}
        </button>

        <button
          onClick={() => setText('')}
          disabled={!text}
          className="px-4 py-3 border border-ink/20 font-mono text-xs tracking-widest uppercase text-ink/50 hover:border-ink/50 hover:text-ink transition-all disabled:opacity-30"
        >
          Clear
        </button>

        <button
          onClick={handleLoadDemos}
          disabled={loadingDemos}
          className="px-4 py-3 border border-ink/20 font-mono text-xs tracking-widest uppercase text-ink/50 hover:border-ink/50 hover:text-ink transition-all ml-auto"
        >
          {loadingDemos ? 'Loading…' : demosOpen ? 'Hide demos ↑' : 'Load demo ↓'}
        </button>
      </div>

      {/* Demo examples */}
      {demosOpen && demos.length > 0 && (
        <div className="mt-6 border border-ink/10 divide-y divide-ink/10">
          <div className="px-4 py-2 bg-parchment-dark">
            <p className="font-mono text-[10px] tracking-widest uppercase text-ink/40">
              Demo examples — click to load
            </p>
          </div>
          {demos.map((demo, i) => (
            <button
              key={i}
              onClick={() => { setText(demo.text); setDemosOpen(false); setError(null) }}
              className="w-full text-left px-4 py-3 hover:bg-parchment-dark transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-sans text-sm font-medium text-ink group-hover:text-accent transition-colors">
                    {demo.label}
                  </p>
                  <p className="font-mono text-[11px] text-ink/40 mt-0.5">
                    {demo.description}
                  </p>
                </div>
                <span className="font-mono text-xs text-ink/30 group-hover:text-accent transition-colors mt-0.5 flex-shrink-0">
                  Load →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* How it works */}
      <div className="mt-12">
        <hr className="rule-line mb-6" />
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display italic text-xl text-ink">How the analysis works</h3>
          <span className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">Section II</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-0 border border-ink/15">
          {[
            { n: '01', title: 'Vague language', weight: '25%', desc: 'Detects 30+ hollow buzzword patterns — rockstar, fast-paced, competitive salary…' },
            { n: '02', title: 'Salary transparency', weight: '30%', desc: 'Checks for a real salary range. No number = 0. A range = 100.' },
            { n: '03', title: 'BERT sentiment', weight: '20%', desc: 'Zero-shot classification detects manipulative or dishonest framing at scale.' },
            { n: '04', title: 'Title mismatch', weight: '15%', desc: 'Compares role title seniority against listed responsibilities. Catches bait-and-switch.' },
            { n: '05', title: 'Red flags', weight: '10%', desc: '35+ toxic culture signals — overwork expectations, deceptive comp language, urgency tactics.' },
          ].map((item, i) => (
            <div
              key={i}
              className={`p-4 ${i < 4 ? 'border-r border-ink/10' : ''} border-b border-ink/10`}
            >
              <div className="font-mono text-[10px] text-ink/30 mb-2 flex items-center justify-between">
                <span className="tracking-widest">{item.n}</span>
                <span className="bg-parchment-dark px-1.5 py-0.5">{item.weight}</span>
              </div>
              <p className="font-sans text-xs font-medium text-ink mb-1.5">{item.title}</p>
              <p className="font-sans text-[11px] text-ink/50 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <hr className="rule-line mt-6" />
      </div>
    </div>
  )
}
