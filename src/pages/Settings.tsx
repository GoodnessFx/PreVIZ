import { useState } from 'react'

const presets = [
  { id: 'minimal', name: 'Minimal', desc: 'Clean text labels, no decorative frames' },
  { id: 'architectural', name: 'Architectural', desc: 'Technical annotations with dimension lines' },
  { id: 'editorial', name: 'Editorial', desc: 'Magazine-style callouts with large typography' },
  { id: 'data-forward', name: 'Data-forward', desc: 'Metrics and specs in tabular panels' },
]

const accentColors = ['#C9793A', '#3EA39A', '#8B7DC9', '#C93A6E', '#3A8BC9']

export default function Settings() {
  const [name, setName] = useState('Jamie Morris')
  const [email] = useState('jamie@studio.io')
  const [studioName, setStudioName] = useState('Morris Studio')
  const [preset, setPreset] = useState('architectural')
  const [accent, setAccent] = useState('#C9793A')
  const [toast, setToast] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const save = () => {
    setToast(true)
    setTimeout(() => setToast(false), 2500)
  }

  return (
    <div style={{ padding: '48px 48px', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', minHeight: '100vh', maxWidth: 760 }}>
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: '#23262C', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 8,
          padding: '10px 20px', fontSize: 13, zIndex: 999, color: '#3EA39A',
          fontFamily: 'JetBrains Mono, monospace',
        }}>SETTINGS SAVED</div>
      )}

      <div style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>SETTINGS</div>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, margin: 0, letterSpacing: '-0.01em' }}>Your account.</h1>
      </div>

      {/* Profile */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 20 }}>PROFILE</div>
        <div style={{ background: '#1C1F24', borderRadius: 10, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Full name" value={name} onChange={setName} />
          <Field label="Email" value={email} disabled />
        </div>
      </section>

      {/* Branding */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 20 }}>BRANDING</div>
        <div style={{ background: '#1C1F24', borderRadius: 10, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Field label="Studio name" value={studioName} onChange={setStudioName} />

          {/* Logo upload */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#8B9099', marginBottom: 8 }}>Studio logo</label>
            <div style={{
              border: '1px dashed rgba(242,240,234,0.15)', borderRadius: 7,
              padding: '20px', textAlign: 'center', cursor: 'pointer',
              color: '#8B9099', fontSize: 13,
            }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>↑</div>
              Upload logo — SVG, PNG (max 500 KB)
            </div>
          </div>

          {/* Accent color */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#8B9099', marginBottom: 8 }}>Accent color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {accentColors.map(c => (
                <button key={c} onClick={() => setAccent(c)} style={{
                  width: 32, height: 32, borderRadius: '50%', background: c, border: 'none',
                  cursor: 'pointer',
                  outline: accent === c ? `2px solid ${c}` : 'none',
                  outlineOffset: 2,
                }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Overlay preset */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 20 }}>DEFAULT OVERLAY STYLE</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {presets.map(p => (
            <button key={p.id} onClick={() => setPreset(p.id)} style={{
              padding: '16px 18px', textAlign: 'left',
              background: preset === p.id ? 'rgba(201,121,58,0.08)' : '#1C1F24',
              border: `1px solid ${preset === p.id ? 'rgba(201,121,58,0.4)' : 'rgba(242,240,234,0.08)'}`,
              borderRadius: 8, cursor: 'pointer', color: '#F2F0EA',
              fontFamily: 'Inter, sans-serif',
            }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, color: preset === p.id ? '#C9793A' : '#F2F0EA' }}>{p.name}</div>
              <div style={{ fontSize: 12, color: '#8B9099' }}>{p.desc}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Custom domain */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 20 }}>CUSTOM DOMAIN</div>
        <div style={{ background: '#1C1F24', borderRadius: 10, padding: '28px 32px' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              placeholder="preview.yourstudio.com"
              disabled
              style={{
                flex: 1, padding: '10px 14px',
                background: '#23262C',
                border: '1px solid rgba(242,240,234,0.08)',
                borderRadius: 6, color: '#8B9099', fontSize: 13,
                fontFamily: 'Inter, sans-serif',
              }}
            />
            <button style={{ padding: '10px 18px', background: 'rgba(201,121,58,0.1)', border: '1px solid rgba(201,121,58,0.2)', borderRadius: 6, color: '#C9793A', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
              Upgrade to Agency
            </button>
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: '#8B9099' }}>
            Custom domains are available on the Agency plan.
          </div>
        </div>
      </section>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={save} style={{
          padding: '12px 28px', background: '#C9793A', border: 'none', borderRadius: 7,
          color: '#F2F0EA', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        }}>Save changes</button>

        <div>
          {deleteConfirm ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#E05252' }}>This permanently deletes your account and all projects.</span>
              <button onClick={() => setDeleteConfirm(false)} style={{ padding: '7px 14px', background: 'transparent', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 5, color: '#8B9099', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Cancel</button>
              <button style={{ padding: '7px 14px', background: 'rgba(224,82,82,0.15)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 5, color: '#E05252', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Delete account</button>
            </div>
          ) : (
            <button onClick={() => setDeleteConfirm(true)} style={{ padding: '10px 18px', background: 'transparent', border: '1px solid rgba(242,240,234,0.1)', borderRadius: 7, color: '#8B9099', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
              Delete account
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, disabled }: { label: string; value: string; onChange?: (v: string) => void; disabled?: boolean }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, color: '#8B9099', marginBottom: 6 }}>{label}</label>
      <input
        value={value}
        onChange={e => onChange?.(e.target.value)}
        disabled={disabled}
        style={{
          width: '100%', padding: '10px 14px',
          background: disabled ? 'rgba(242,240,234,0.04)' : '#23262C',
          border: '1px solid rgba(242,240,234,0.1)',
          borderRadius: 6, color: disabled ? '#8B9099' : '#F2F0EA', fontSize: 14,
          fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box',
        }}
      />
    </div>
  )
}
