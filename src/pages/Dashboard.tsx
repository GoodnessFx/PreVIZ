import { useState } from 'react'
import Iris from '../components/Iris'

interface Props { navigate: (p: string) => void }

const projects = [
  {
    id: 1,
    title: 'Meridian Tower — Phase 2',
    industry: 'Architecture',
    status: 'ready',
    views: 847,
    thumb: 'photo-1486325212027-8081e485255e',
    updated: '2 hours ago',
    overlays: 12,
    duration: '3m 24s',
  },
  {
    id: 2,
    title: 'Oakwood Residences',
    industry: 'Real Estate',
    status: 'processing',
    progress: 0.62,
    views: 0,
    thumb: 'photo-1600607687939-ce8a6c25118c',
    updated: 'Just now',
    overlays: 0,
    duration: '1m 48s',
  },
  {
    id: 3,
    title: 'The Pearl — Hospitality Reveal',
    industry: 'Hospitality',
    status: 'ready',
    views: 2341,
    thumb: 'photo-1566073771259-6a8506099945',
    updated: '3 days ago',
    overlays: 18,
    duration: '4m 12s',
  },
  {
    id: 4,
    title: 'Lumière Fashion Show BTS',
    industry: 'Fashion',
    status: 'ready',
    views: 392,
    thumb: 'photo-1558618666-fcd25c85cd64',
    updated: '1 week ago',
    overlays: 7,
    duration: '2m 01s',
  },
  {
    id: 5,
    title: 'Restaurant Takumi — Grand Opening',
    industry: 'Food & Beverage',
    status: 'failed',
    views: 0,
    thumb: 'photo-1414235077428-338989a2e8c0',
    updated: '5 days ago',
    overlays: 0,
    duration: '—',
  },
]

const statusColors: Record<string, string> = {
  ready: '#3EA39A',
  processing: '#C9793A',
  failed: '#E05252',
}

export default function Dashboard({ navigate }: Props) {
  const [view, setView] = useState<'grid' | 'list'>('grid')

  return (
    <div style={{ padding: '48px 48px', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>PROJECTS</div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, margin: 0, letterSpacing: '-0.01em' }}>Your work.</h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
            style={{
              padding: '9px 16px', background: 'transparent',
              border: '1px solid rgba(242,240,234,0.12)', borderRadius: 7,
              color: '#8B9099', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}
          >
            {view === 'grid' ? '≡ List' : '⊞ Grid'}
          </button>
          <button
            onClick={() => navigate('upload')}
            style={{
              padding: '9px 20px', background: '#C9793A',
              border: 'none', borderRadius: 7,
              color: '#F2F0EA', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}
          >
            + Upload video
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, marginBottom: 40 }}>
        {[
          { label: 'TOTAL PROJECTS', value: '5', sub: '3 ready' },
          { label: 'TOTAL VIEWS', value: '3,580', sub: 'last 30 days' },
          { label: 'STORAGE USED', value: '24.3 GB', sub: 'of 100 GB' },
          { label: 'AVG COMPLETION', value: '67%', sub: 'across all projects' },
        ].map(({ label, value, sub }) => (
          <div key={label} style={{ background: '#1C1F24', padding: '24px 28px' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 10 }}>{label}</div>
            <div style={{ fontFamily: 'Fraunces, serif', fontSize: 28, fontWeight: 500, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 12, color: '#8B9099' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Projects */}
      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} navigate={navigate} />
          ))}
          {/* Empty new project card */}
          <button
            onClick={() => navigate('upload')}
            style={{
              background: 'transparent',
              border: '1px dashed rgba(242,240,234,0.12)',
              borderRadius: 10,
              cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 12, minHeight: 220,
              color: '#8B9099',
              transition: 'border-color 0.15s, color 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,121,58,0.4)'; e.currentTarget.style.color = '#C9793A' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(242,240,234,0.12)'; e.currentTarget.style.color = '#8B9099' }}
          >
            <span style={{ fontSize: 28 }}>+</span>
            <span style={{ fontSize: 13, fontFamily: 'Inter, sans-serif' }}>Upload new video</span>
          </button>
        </div>
      ) : (
        <div style={{ border: '1px solid rgba(242,240,234,0.08)', borderRadius: 10, overflow: 'hidden' }}>
          {projects.map((p, i) => (
            <div key={p.id} style={{
              display: 'grid', gridTemplateColumns: '40px 1fr 120px 100px 100px 120px',
              alignItems: 'center', gap: 16, padding: '16px 24px',
              borderBottom: i < projects.length - 1 ? '1px solid rgba(242,240,234,0.06)' : 'none',
              background: 'transparent',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(242,240,234,0.02)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 6, overflow: 'hidden', background: '#23262C',
              }}>
                <img src={`https://images.unsplash.com/${p.thumb}?w=72&h=72&fit=crop`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7)' }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: '#8B9099', marginTop: 2 }}>{p.industry}</div>
              </div>
              <StatusChip status={p.status} progress={p.progress} />
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#3EA39A' }}>{p.views.toLocaleString()} views</div>
              <div style={{ fontSize: 12, color: '#8B9099' }}>{p.updated}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => navigate('editor')} style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(242,240,234,0.12)', borderRadius: 5, color: '#F2F0EA', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Edit</button>
                <button onClick={() => navigate('analytics')} style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(242,240,234,0.12)', borderRadius: 5, color: '#8B9099', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Stats</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatusChip({ status, progress }: { status: string; progress?: number }) {
  if (status === 'processing') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Iris size={20} progress={progress ?? 0.5} spinning />
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#C9793A', letterSpacing: '0.06em' }}>
          {Math.round((progress ?? 0.5) * 100)}%
        </span>
      </div>
    )
  }

  return (
    <span style={{
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 10,
      color: statusColors[status] ?? '#8B9099',
      letterSpacing: '0.08em',
      background: `${statusColors[status] ?? '#8B9099'}18`,
      padding: '3px 8px', borderRadius: 100,
    }}>
      {status.toUpperCase()}
    </span>
  )
}

function ProjectCard({ project: p, navigate }: { project: typeof projects[0]; navigate: (s: string) => void }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#1C1F24', borderRadius: 10,
        border: `1px solid ${hovered ? 'rgba(201,121,58,0.3)' : 'rgba(242,240,234,0.06)'}`,
        overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color 0.2s',
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', aspectRatio: '16/9', background: '#23262C', overflow: 'hidden' }}>
        <img
          src={`https://images.unsplash.com/${p.thumb}?w=600&h=338&fit=crop&auto=format`}
          alt={p.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(0.6)', transition: 'filter 0.3s' }}
        />

        {p.status === 'processing' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(20,22,26,0.7)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <Iris size={56} progress={p.progress ?? 0.5} spinning color="#C9793A" />
              <div style={{ marginTop: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#C9793A' }}>
                EXTRACTING {Math.round((p.progress ?? 0.5) * 100)}%
              </div>
            </div>
          </div>
        )}

        {p.status === 'failed' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(20,22,26,0.8)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>✕</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#E05252' }}>EXTRACTION FAILED</div>
              <button style={{ marginTop: 10, padding: '6px 14px', background: 'rgba(224,82,82,0.15)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 5, color: '#E05252', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Retry upload</button>
            </div>
          </div>
        )}

        {p.status === 'ready' && hovered && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(20,22,26,0.5)',
            gap: 8,
          }}>
            <button onClick={() => navigate('editor')} style={{ padding: '8px 16px', background: '#C9793A', border: 'none', borderRadius: 6, color: '#F2F0EA', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Edit overlays</button>
            <button onClick={() => navigate('analytics')} style={{ padding: '8px 16px', background: 'rgba(242,240,234,0.1)', border: '1px solid rgba(242,240,234,0.2)', borderRadius: 6, color: '#F2F0EA', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>View stats</button>
          </div>
        )}

        {/* Status pill */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <StatusChip status={p.status} progress={p.progress} />
        </div>

        {/* Views */}
        {p.status === 'ready' && (
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, background: 'rgba(20,22,26,0.7)', padding: '3px 8px', borderRadius: 4, color: '#3EA39A' }}>
              {p.views.toLocaleString()} views
            </span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '16px 18px' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.08em', marginBottom: 6 }}>{p.industry.toUpperCase()}</div>
        <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 17, fontWeight: 500, margin: '0 0 10px', letterSpacing: '-0.01em' }}>{p.title}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#8B9099' }}>
          <span>{p.overlays} overlays</span>
          <span>{p.updated}</span>
        </div>
      </div>
    </div>
  )
}
