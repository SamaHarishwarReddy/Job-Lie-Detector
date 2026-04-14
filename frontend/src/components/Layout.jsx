import { NavLink } from 'react-router-dom'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ink/20 bg-parchment">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center justify-between py-2 border-b border-ink/10">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/40 uppercase">
              NLP-Powered Analysis
            </p>
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/40 uppercase">
              Est. 2024 · Free Tool
            </p>
          </div>

          <div className="py-5 text-center">
            <h1 className="font-display text-5xl md:text-6xl tracking-tight text-ink leading-none">
              The Job Listing
              <span className="italic text-accent"> Lie Detector</span>
            </h1>
            <p className="mt-2 font-sans text-sm text-ink/50 tracking-wide">
              Paste any job posting. We'll tell you if it's honest.
            </p>
          </div>

          <nav className="flex items-center gap-8 pb-3 border-t border-ink/10 pt-3">
            {[
              { to: '/', label: 'Analyse' },
              { to: '/history', label: 'History' },
            ].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `font-mono text-xs tracking-[0.15em] uppercase transition-colors ${
                    isActive
                      ? 'text-accent border-b-2 border-accent pb-0.5'
                      : 'text-ink/50 hover:text-ink'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        {children}
      </main>

      <footer className="border-t border-ink/10 py-4">
        <p className="text-center font-mono text-[10px] tracking-widest text-ink/30 uppercase">
          Built with FastAPI · BERT · spaCy · React
        </p>
      </footer>
    </div>
  )
}
