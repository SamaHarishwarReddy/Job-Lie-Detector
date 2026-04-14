import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
const VERDICT_COLOR = { Trustworthy: '#1a6b3c', Suspicious: '#8b5a00', Misleading: '#c8382a', Deceptive: '#4a0808' }
const SHORT_LABELS = {
  'Vague language': 'Vague', 'Salary transparency': 'Salary',
  'Tone & sentiment': 'Tone', 'Title vs. responsibilities': 'Title', 'Red flag keywords': 'Red flags',
}
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-ink text-parchment px-3 py-2 rounded text-xs font-mono shadow-lg">
      <p className="font-medium">{d.fullLabel}</p>
      <p className="text-parchment/60 mt-0.5">Score: {d.score}/100</p>
    </div>
  )
}
export default function ScoreRadar({ breakdown, verdict }) {
  const color = VERDICT_COLOR[verdict] || '#8b5a00'
  const data = breakdown.map(b => ({ label: SHORT_LABELS[b.label] || b.label, fullLabel: b.label, score: b.score }))
  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius={85}>
          <PolarGrid stroke="rgba(58,55,51,0.15)" />
          <PolarAngleAxis dataKey="label" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'rgba(15,14,13,0.45)' }} />
          <Radar dataKey="score" stroke={color} fill={color} fillOpacity={0.15} strokeWidth={1.5} />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
