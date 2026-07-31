import { useState } from 'react'
import Iris from '../components/Iris'

const projects = [
  { id: 1, title: 'Meridian Tower — Phase 2', views: 847, completion: 0.71 },
  { id: 3, title: 'The Pearl — Hospitality Reveal', views: 2341, completion: 0.84 },
  { id: 4, title: 'Lumière Fashion Show BTS', views: 392, completion: 0.58 },
]

const dropoffData = [
  { bucket: '0–10%', pct: 100 },
  { bucket: '10–20%', pct: 91 },
  { bucket: '20–30%', pct: 84 },
  { bucket: '30–40%', pct: 78 },
  { bucket: '40–50%', pct: 72 },
  { bucket: '50–60%', pct: 67 },
  { bucket: '60–70%', pct: 61 },
  { bucket: '70–80%', pct: 53 },
  { bucket: '80–90%', pct: 44 },
  { bucket: '90–100%', pct: 71 },
]

const replayData = [
  { range: '0–10%', replays: 12 },
  { range: '10–20%', replays: 18 },
  { range: '20–30%', replays: 34 },
  { range: '30–40%', replays: 28 },
  { range: '40–50%', replays: 22 },
  { range: '50–60%', replays: 41 },
  { range: '60–70%', replays: 67 },
  { range: '70–80%', replays: 39 },
  { range: '80–90%', replays: 29 },
  { range: '90–100%', replays: 55 },
]

export default function Analytics() {
  const [selectedProject, setSelectedProject] = useState(projects[0])

  const maxReplays = Math.max(...replayData.map(d => d.replays))

  return (
    <div style={{ padding: '48px 48px', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 36 }}>
        <div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>ANALYTICS</div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, margin: 0, letterSpacing: '-0.01em' }}>How clients engage.</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['7d', '30d', '90d'].map(r => (
            <button key={r} style={{
              padding: '6px 14px', background: r === '30d' ? 'rgba(62,163,154,0.15)' : 'transparent',
              border: `1px solid ${r === '30d' ? 'rgba(62,163,154,0.4)' : 'rgba(242,240,234,0.12)'}`,
              borderRadius: 6, color: r === '30d' ? '#3EA39A' : '#8B9099',
              fontSize: 12, cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace',
            }}>{r}</button>
          ))}
        </div>
      </div>

      {/* Project selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 36 }}>
        {projects.map(p => (
          <button key={p.id} onClick={() => setSelectedProject(p)} style={{
            padding: '10px 18px',
            background: selectedProject.id === p.id ? 'rgba(201,121,58,0.12)' : '#1C1F24',
            border: `1px solid ${selectedProject.id === p.id ? 'rgba(201,121,58,0.4)' : 'rgba(242,240,234,0.08)'}`,
            borderRadius: 8, color: selectedProject.id === p.id ? '#F2F0EA' : '#8B9099',
            fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>
            {p.title}
          </button>
        ))}
      </div>

      {/* KPI tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, marginBottom: 32 }}>
        {[
          { label: 'TOTAL VIEWS', value: selectedProject.views.toLocaleString(), delta: '+12%', positive: true },
          { label: 'AVG TIME SPENT', value: '2m 41s', delta: '+8s', positive: true },
          { label: 'COMPLETION RATE', value: `${Math.round(selectedProject.completion * 100)}%`, delta: '-3%', positive: false },
          { label: 'REPLAY SECTIONS', value: '3', delta: 'Most: 60–70%', positive: null },
        ].map(({ label, value, delta, positive }) => (
          <div key={label} style={{ background: '#1C1F24', padding: '24px 28px' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 10 }}>{label}</div>
            <div style={{ fontFamily: 'Fraunces, serif', fontSize: 32, fontWeight: 500, marginBottom: 6 }}>{value}</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: positive === null ? '#8B9099' : positive ? '#3EA39A' : '#E05252' }}>{delta}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Completion iris */}
        <div style={{ background: '#1C1F24', borderRadius: 10, padding: '32px' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 20 }}>COMPLETION RATE</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <div style={{ position: 'relative' }}>
              <Iris size={120} progress={selectedProject.completion} color="#C9793A" />
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 500,
              }}>
                {Math.round(selectedProject.completion * 100)}%
              </div>
            </div>
            <div>
              <p style={{ fontSize: 14, color: '#8B9099', lineHeight: 1.65, margin: 0 }}>
                {Math.round(selectedProject.completion * selectedProject.views).toLocaleString()} of {selectedProject.views.toLocaleString()} viewers reached the end of this preview.
              </p>
              <div style={{ marginTop: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A' }}>
                Industry avg: 54% — you're {selectedProject.completion > 0.54 ? 'above' : 'below'} average
              </div>
            </div>
          </div>
        </div>

        {/* Drop-off funnel */}
        <div style={{ background: '#1C1F24', borderRadius: 10, padding: '32px' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 20 }}>DROP-OFF FUNNEL</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {dropoffData.map(({ bucket, pct }) => (
              <div key={bucket} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#8B9099', width: 60, flexShrink: 0 }}>{bucket}</span>
                <div style={{ flex: 1, height: 6, background: 'rgba(242,240,234,0.06)', borderRadius: 2 }}>
                  <div style={{
                    height: '100%', borderRadius: 2,
                    width: `${pct}%`,
                    background: pct > 80 ? '#3EA39A' : pct > 60 ? '#C9793A' : pct > 40 ? '#8A5629' : '#E05252',
                    transition: 'width 0.5s ease',
                  }} />
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#8B9099', width: 32, textAlign: 'right' }}>{pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most replayed */}
      <div style={{ background: '#1C1F24', borderRadius: 10, padding: '32px' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 6 }}>MOST REPLAYED</div>
        <p style={{ fontSize: 13, color: '#8B9099', margin: '0 0 20px' }}>
          Sections viewers scrubbed back to revisit. Spikes = high-interest moments worth featuring as overlays.
        </p>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 100 }}>
          {replayData.map(({ range, replays }) => {
            const h = (replays / maxReplays) * 100
            const isHottest = replays === maxReplays
            return (
              <div key={range} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: '100%', height: `${h}%`,
                  background: isHottest ? '#C9793A' : 'rgba(201,121,58,0.3)',
                  borderRadius: '3px 3px 0 0',
                  position: 'relative',
                }}>
                  {isHottest && (
                    <div style={{
                      position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)',
                      fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#C9793A', whiteSpace: 'nowrap',
                    }}>HOT</div>
                  )}
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8, color: '#8B9099', textAlign: 'center' }}>{range.split('–')[0]}%</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
