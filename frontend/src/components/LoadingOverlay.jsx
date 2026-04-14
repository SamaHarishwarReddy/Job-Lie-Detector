export default function LoadingOverlay({ progress }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-parchment/90 backdrop-blur-sm">
      <div className="max-w-sm w-full mx-6 border border-ink/20 bg-parchment p-8 text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 border-2 border-ink/10" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-ink/20 border-t-ink rounded-full animate-spin" />
          </div>
        </div>
        <p className="font-display italic text-xl text-ink mb-2">Analysing…</p>
        <p className="font-mono text-[11px] text-ink/40 tracking-wide min-h-[1.5em]">{progress || 'Processing…'}</p>
      </div>
    </div>
  )
}
