import Iris from './Iris'

type Page = 'dashboard' | 'upload' | 'editor' | 'analytics' | 'billing' | 'settings' | string

interface NavProps {
  page: Page
  navigate: (p: any) => void
  onSignOut: () => void
}

const links = [
  { id: 'dashboard', label: 'Projects', icon: GridIcon },
  { id: 'upload', label: 'Upload', icon: UploadIcon },
  { id: 'editor', label: 'Overlay Builder', icon: LayersIcon },
  { id: 'analytics', label: 'Analytics', icon: ChartIcon },
  { id: 'billing', label: 'Billing', icon: CardIcon },
  { id: 'settings', label: 'Settings', icon: GearIcon },
]

export default function Nav({ page, navigate, onSignOut }: NavProps) {
  return (
    <aside style={{
      position: 'fixed',
      left: 0, top: 0, bottom: 0,
      width: 220,
      background: '#1C1F24',
      borderRight: '1px solid rgba(242,240,234,0.08)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 20px 24px', borderBottom: '1px solid rgba(242,240,234,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Iris size={28} progress={0.75} />
          <span style={{
            fontFamily: 'Fraunces, Georgia, serif',
            fontSize: 20,
            fontWeight: 500,
            color: '#F2F0EA',
            letterSpacing: '-0.01em',
          }}>PreViz</span>
        </div>
        <div style={{ marginTop: 6 }}>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10,
            color: '#3EA39A',
            letterSpacing: '0.08em',
          }}>STUDIO PLAN</span>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '12px 0' }}>
        {links.map(({ id, label, icon: Icon }) => {
          const active = page === id
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 20px',
                background: active ? 'rgba(201,121,58,0.12)' : 'transparent',
                border: 'none',
                borderLeft: active ? '2px solid #C9793A' : '2px solid transparent',
                color: active ? '#F2F0EA' : '#8B9099',
                cursor: 'pointer',
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                fontWeight: active ? 500 : 400,
                textAlign: 'left',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon active={active} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(242,240,234,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{
            width: 28, height: 28,
            borderRadius: '50%',
            background: 'rgba(201,121,58,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, color: '#C9793A', fontWeight: 600,
            fontFamily: 'Inter, sans-serif',
          }}>JM</div>
          <div>
            <div style={{ fontSize: 12, color: '#F2F0EA', fontFamily: 'Inter, sans-serif' }}>Jamie Morris</div>
            <div style={{ fontSize: 11, color: '#8B9099', fontFamily: 'Inter, sans-serif' }}>jamie@studio.io</div>
          </div>
        </div>
        <button
          onClick={onSignOut}
          style={{
            width: '100%',
            padding: '7px 12px',
            background: 'transparent',
            border: '1px solid rgba(242,240,234,0.12)',
            borderRadius: 6,
            color: '#8B9099',
            fontSize: 12,
            fontFamily: 'Inter, sans-serif',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}

function GridIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="1" y="1" width="5.5" height="5.5" rx="1" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <rect x="8.5" y="1" width="5.5" height="5.5" rx="1" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <rect x="1" y="8.5" width="5.5" height="5.5" rx="1" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
    </svg>
  )
}

function UploadIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path d="M7.5 9.5V2M4.5 5L7.5 2L10.5 5" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 11v1.5a.5.5 0 00.5.5h10a.5.5 0 00.5-.5V11" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function LayersIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path d="M7.5 1L13 4.5L7.5 8L2 4.5L7.5 1Z" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M2 7.5L7.5 11L13 7.5" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 10.5L7.5 14L13 10.5" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChartIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="1" y="8" width="3" height="6" rx="1" fill={active ? '#C9793A' : '#8B9099'} fillOpacity="0.8" />
      <rect x="6" y="5" width="3" height="9" rx="1" fill={active ? '#C9793A' : '#8B9099'} fillOpacity="0.8" />
      <rect x="11" y="2" width="3" height="12" rx="1" fill={active ? '#C9793A' : '#8B9099'} fillOpacity="0.8" />
    </svg>
  )
}

function CardIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="1" y="3" width="13" height="9" rx="1.5" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <path d="M1 6h13" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <rect x="3" y="8.5" width="3" height="1.5" rx="0.5" fill={active ? '#C9793A' : '#8B9099'} />
    </svg>
  )
}

function GearIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <circle cx="7.5" cy="7.5" r="2" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" />
      <path d="M7.5 1v1.5M7.5 12.5V14M1 7.5h1.5M12.5 7.5H14M2.929 2.929l1.06 1.06M10.01 10.01l1.06 1.06M2.929 12.071l1.06-1.06M10.01 4.99l1.06-1.06" stroke={active ? '#C9793A' : '#8B9099'} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
