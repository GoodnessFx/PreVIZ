import { useState, useRef, useCallback } from 'react'

interface Props { navigate: (p: string) => void }

interface Overlay {
  id: number
  label: string
  type: string
  start: number
  end: number
  color: string
}

const PRESET_OVERLAYS = [
  { label: 'Floor area', type: 'spec', color: '#3EA39A' },
  { label: 'Ceiling height', type: 'spec', color: '#3EA39A' },
  { label: 'Materials callout', type: 'annotation', color: '#C9793A' },
  { label: 'North arrow', type: 'navigation', color: '#8B9099' },
  { label: 'Scale reference', type: 'spec', color: '#3EA39A' },
  { label: 'Phase label', type: 'annotation', color: '#C9793A' },
  { label: 'View name', type: 'navigation', color: '#8B9099' },
  { label: 'Custom text', type: 'text', color: '#F2F0EA' },
]

const INDUSTRIES = ['Architecture', 'Real Estate', 'Hospitality', 'Fashion', 'Food & Beverage']

const initialOverlays: Overlay[] = [
  { id: 1, label: 'Entrance foyer — 12m²', type: 'spec', start: 0.05, end: 0.22, color: '#3EA39A' },
  { id: 2, label: 'Structural beam: Douglas Fir', type: 'annotation', start: 0.28, end: 0.44, color: '#C9793A' },
  { id: 3, label: 'Open-plan living — 48m²', type: 'spec', start: 0.50, end: 0.70, color: '#3EA39A' },
  { id: 4, label: 'Phase 2 completion: Q4 2025', type: 'annotation', start: 0.78, end: 0.95, color: '#C9793A' },
]

export default function OverlayBuilder({ navigate }: Props) {
  const [overlays, setOverlays] = useState<Overlay[]>(initialOverlays)
  const [scrub, setScrub] = useState(0.35)
  const [selected, setSelected] = useState<number | null>(1)
  const [industry, setIndustry] = useState('Architecture')
  const [dragging, setDragging] = useState<{ id: number; handle: 'start' | 'end' | 'body' } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const timelineRef = useRef<HTMLDivElement>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const activeOverlays = overlays.filter(o => scrub >= o.start && scrub <= o.end)

  const addOverlay = (preset: typeof PRESET_OVERLAYS[0]) => {
    const id = Date.now()
    const newOverlay: Overlay = {
      id,
      label: preset.label,
      type: preset.type,
      start: Math.max(0, scrub - 0.05),
      end: Math.min(1, scrub + 0.15),
      color: preset.color,
    }
    setOverlays(prev => [...prev, newOverlay])
    setSelected(id)
    showToast(`Added "${preset.label}"`)
  }

  const deleteOverlay = (id: number) => {
    const o = overlays.find(o => o.id === id)
    setOverlays(prev => prev.filter(o => o.id !== id))
    setSelected(null)
    if (o) showToast(`Deleted "${o.label}"`)
  }

  const handleTimelinePointer = useCallback((e: React.PointerEvent) => {
    if (!timelineRef.current) return
    const rect = timelineRef.current.getBoundingClientRect()
    const t = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    setScrub(t)
  }, [])

  const handleDragMove = useCallback((e: React.PointerEvent) => {
    if (!dragging || !timelineRef.current) return
    const rect = timelineRef.current.getBoundingClientRect()
    const t = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))

    setOverlays(prev => prev.map(o => {
      if (o.id !== dragging.id) return o
      if (dragging.handle === 'start') return { ...o, start: Math.min(t, o.end - 0.02) }
      if (dragging.handle === 'end') return { ...o, end: Math.max(t, o.start + 0.02) }
      const width = o.end - o.start
      const newStart = Math.max(0, Math.min(1 - width, t - width / 2))
      return { ...o, start: newStart, end: newStart + width }
    }))
  }, [dragging])

  const selectedOverlay = overlays.find(o => o.id === selected)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', overflow: 'hidden' }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: '#23262C', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 8,
          padding: '10px 20px', fontSize: 13, zIndex: 999,
          fontFamily: 'Inter, sans-serif', color: '#F2F0EA',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        }}>
          {toast}
        </div>
      )}

      {/* Top bar */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', borderBottom: '1px solid rgba(242,240,234,0.08)',
        background: '#1C1F24',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('dashboard')} style={{ background: 'none', border: 'none', color: '#8B9099', cursor: 'pointer', fontSize: 14, padding: 0, fontFamily: 'Inter, sans-serif' }}>← Projects</button>
          <span style={{ color: 'rgba(242,240,234,0.15)' }}>/</span>
          <span style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 500 }}>Meridian Tower — Phase 2</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', padding: '4px 10px', background: 'rgba(62,163,154,0.1)', borderRadius: 100 }}>ARCHITECTURE</span>
          <button style={{ padding: '7px 16px', background: 'transparent', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 6, color: '#F2F0EA', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Preview link</button>
          <button onClick={() => showToast('Changes saved.')} style={{ padding: '7px 16px', background: '#C9793A', border: 'none', borderRadius: 6, color: '#F2F0EA', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Save changes</button>
        </div>
      </div>

      {/* Main area */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 300px', overflow: 'hidden' }}>

        {/* Canvas + timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Canvas preview */}
          <div style={{ flex: 1, position: 'relative', background: '#23262C', overflow: 'hidden' }}>
            <img
              src={`https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&h=700&fit=crop&auto=format`}
              alt="Preview"
              style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit: 'cover', filter: `brightness(${0.4 + scrub * 0.35})`,
              }}
            />

            {/* Active overlays rendered on canvas */}
            {activeOverlays.map((o, i) => (
              <div key={o.id} style={{
                position: 'absolute',
                left: `${10 + i * 2}%`,
                top: `${20 + i * 15}%`,
                background: 'rgba(20,22,26,0.85)',
                border: `1px solid ${o.color}`,
                borderLeft: `3px solid ${o.color}`,
                borderRadius: 6,
                padding: '8px 14px',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                animation: 'fade-in 0.2s ease',
              }} onClick={() => setSelected(o.id)}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: o.color, letterSpacing: '0.08em', marginBottom: 3 }}>{o.type.toUpperCase()}</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{o.label}</div>
              </div>
            ))}

            {/* Scrub position indicator */}
            <div style={{
              position: 'absolute', bottom: 16, right: 16,
              fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A',
              background: 'rgba(20,22,26,0.7)', padding: '4px 10px', borderRadius: 4,
            }}>
              {Math.round(scrub * 100)}% — {overlays.filter(o => scrub >= o.start && scrub <= o.end).length} overlays visible
            </div>
          </div>

          {/* Timeline */}
          <div style={{ height: 160, background: '#1C1F24', borderTop: '1px solid rgba(242,240,234,0.08)', padding: '16px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099', letterSpacing: '0.08em' }}>TIMELINE — drag markers to adjust range</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A' }}>
                {Math.round(scrub * 204)}s / 204s
              </div>
            </div>

            <div
              ref={timelineRef}
              style={{ position: 'relative', height: 80, cursor: 'crosshair' }}
              onPointerDown={handleTimelinePointer}
              onPointerMove={e => { if (dragging) handleDragMove(e); else if (e.buttons === 1) handleTimelinePointer(e) }}
              onPointerUp={() => setDragging(null)}
            >
              {/* Track background */}
              <div style={{ position: 'absolute', top: 20, left: 0, right: 0, height: 40, background: 'rgba(242,240,234,0.04)', borderRadius: 4 }} />

              {/* Tick marks */}
              {Array.from({ length: 11 }, (_, i) => (
                <div key={i} style={{
                  position: 'absolute', top: 0, left: `${i * 10}%`,
                  height: 16, width: 1, background: 'rgba(242,240,234,0.1)',
                }} />
              ))}

              {/* Overlay tracks */}
              {overlays.map((o, i) => {
                const trackY = 22 + (i % 3) * 12
                return (
                  <div key={o.id} style={{ position: 'absolute', top: trackY, left: `${o.start * 100}%`, width: `${(o.end - o.start) * 100}%`, height: 10, zIndex: 2 }}>
                    {/* Body */}
                    <div
                      style={{
                        position: 'absolute', inset: 0,
                        background: o.color,
                        opacity: selected === o.id ? 0.7 : 0.35,
                        borderRadius: 3,
                        cursor: 'grab',
                      }}
                      onPointerDown={e => { e.stopPropagation(); setSelected(o.id); setDragging({ id: o.id, handle: 'body' }) }}
                    />
                    {/* Start handle */}
                    <div style={{ position: 'absolute', left: -3, top: -1, width: 6, height: 12, background: o.color, borderRadius: 2, cursor: 'ew-resize', zIndex: 3 }}
                      onPointerDown={e => { e.stopPropagation(); setDragging({ id: o.id, handle: 'start' }) }} />
                    {/* End handle */}
                    <div style={{ position: 'absolute', right: -3, top: -1, width: 6, height: 12, background: o.color, borderRadius: 2, cursor: 'ew-resize', zIndex: 3 }}
                      onPointerDown={e => { e.stopPropagation(); setDragging({ id: o.id, handle: 'end' }) }} />
                  </div>
                )
              })}

              {/* Playhead */}
              <div style={{ position: 'absolute', top: 0, left: `${scrub * 100}%`, width: 2, height: '100%', background: '#C9793A', borderRadius: 1, pointerEvents: 'none', zIndex: 10 }}>
                <div style={{ position: 'absolute', top: -4, left: -4, width: 10, height: 10, background: '#C9793A', borderRadius: '50%' }} />
              </div>
            </div>

            {/* % labels */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
              {[0, 25, 50, 75, 100].map(p => (
                <span key={p} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#8B9099' }}>{p}%</span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ background: '#1C1F24', borderLeft: '1px solid rgba(242,240,234,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Industry picker */}
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(242,240,234,0.08)' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099', letterSpacing: '0.08em', marginBottom: 10 }}>PRESET PACKS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {INDUSTRIES.map(ind => (
                <button key={ind} onClick={() => setIndustry(ind)} style={{
                  padding: '4px 10px', borderRadius: 100,
                  background: industry === ind ? 'rgba(201,121,58,0.2)' : 'transparent',
                  border: `1px solid ${industry === ind ? '#C9793A' : 'rgba(242,240,234,0.12)'}`,
                  color: industry === ind ? '#C9793A' : '#8B9099',
                  fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                }}>
                  {ind}
                </button>
              ))}
            </div>
          </div>

          {/* Quick-add */}
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(242,240,234,0.08)', flex: '0 0 auto' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099', letterSpacing: '0.08em', marginBottom: 10 }}>QUICK ADD</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {PRESET_OVERLAYS.map(p => (
                <button key={p.label} onClick={() => addOverlay(p)} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 10px', background: 'transparent',
                  border: '1px solid rgba(242,240,234,0.08)', borderRadius: 6,
                  color: '#F2F0EA', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                  textAlign: 'left', transition: 'border-color 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,121,58,0.3)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(242,240,234,0.08)'}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  {p.label}
                  <span style={{ marginLeft: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#8B9099' }}>{p.type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Overlay list */}
          <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099', letterSpacing: '0.08em', marginBottom: 10 }}>
              ALL OVERLAYS ({overlays.length})
            </div>
            {overlays.map(o => (
              <div
                key={o.id}
                onClick={() => setSelected(o.id)}
                style={{
                  padding: '10px 12px', borderRadius: 7, marginBottom: 6,
                  background: selected === o.id ? 'rgba(201,121,58,0.1)' : 'transparent',
                  border: `1px solid ${selected === o.id ? 'rgba(201,121,58,0.3)' : 'rgba(242,240,234,0.06)'}`,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: o.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{o.label}</span>
                  <button
                    onClick={e => { e.stopPropagation(); deleteOverlay(o.id) }}
                    style={{ background: 'none', border: 'none', color: '#8B9099', cursor: 'pointer', fontSize: 14, padding: '0 2px', lineHeight: 1 }}
                  >×</button>
                </div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099' }}>
                  {Math.round(o.start * 100)}% – {Math.round(o.end * 100)}%
                </div>
              </div>
            ))}

            {overlays.length === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#8B9099' }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>◎</div>
                <p style={{ fontSize: 13, margin: 0, lineHeight: 1.6 }}>No overlays yet — use Quick Add to place your first annotation.</p>
              </div>
            )}
          </div>

          {/* Selected overlay editor */}
          {selectedOverlay && (
            <div style={{ padding: '16px', borderTop: '1px solid rgba(242,240,234,0.08)', background: '#23262C' }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B9099', letterSpacing: '0.08em', marginBottom: 12 }}>EDIT OVERLAY</div>
              <input
                value={selectedOverlay.label}
                onChange={e => setOverlays(prev => prev.map(o => o.id === selectedOverlay.id ? { ...o, label: e.target.value } : o))}
                style={{
                  width: '100%', padding: '8px 10px', background: '#1C1F24',
                  border: '1px solid rgba(242,240,234,0.12)', borderRadius: 6,
                  color: '#F2F0EA', fontSize: 13, fontFamily: 'Inter, sans-serif',
                  outline: 'none', boxSizing: 'border-box', marginBottom: 8,
                }}
              />
              <div style={{ display: 'flex', gap: 8, fontSize: 12, color: '#8B9099', fontFamily: 'JetBrains Mono, monospace' }}>
                <span>Start: {Math.round(selectedOverlay.start * 100)}%</span>
                <span>End: {Math.round(selectedOverlay.end * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
