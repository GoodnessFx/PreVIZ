import { useState } from 'react'
import Iris from '../components/Iris'

interface Props {
  mode: 'login' | 'signup'
  onAuth: () => void
  navigate: (p: string) => void
}

export default function Auth({ mode, onAuth, navigate }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [magicSent, setMagicSent] = useState(false)
  const [usePassword, setUsePassword] = useState(mode === 'login')

  const handleMagic = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setMagicSent(true)
  }

  const handlePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    onAuth()
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#14161A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, sans-serif', color: '#F2F0EA',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background iris */}
      <div style={{ position: 'absolute', opacity: 0.04, pointerEvents: 'none' }}>
        <Iris size={600} progress={0.5} />
      </div>

      {/* Grid */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.03, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(242,240,234,1) 1px, transparent 1px), linear-gradient(90deg, rgba(242,240,234,1) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      <div style={{
        position: 'relative', width: '100%', maxWidth: 420,
        padding: '48px 40px',
        background: '#1C1F24',
        border: '1px solid rgba(242,240,234,0.08)',
        borderRadius: 12,
        margin: 24,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <Iris size={36} progress={0.75} />
          </div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 26, fontWeight: 500, margin: '0 0 6px', letterSpacing: '-0.01em' }}>
            {mode === 'login' ? 'Welcome back.' : 'Start your trial.'}
          </h1>
          <p style={{ fontSize: 14, color: '#8B9099', margin: 0 }}>
            {mode === 'login' ? "Sign in to your PreViz account." : "No credit card required — 14 days free."}
          </p>
        </div>

        {magicSent ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ marginBottom: 16 }}>
              <Iris size={48} progress={0.9} />
            </div>
            <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500, margin: '0 0 10px' }}>Check your inbox.</h3>
            <p style={{ fontSize: 14, color: '#8B9099', lineHeight: 1.6 }}>
              We sent a magic link to <strong style={{ color: '#F2F0EA' }}>{email}</strong>.<br />
              Click it to sign in — no password needed.
            </p>
            <button onClick={onAuth} style={{
              marginTop: 24,
              padding: '10px 24px', background: 'rgba(201,121,58,0.15)',
              border: '1px solid rgba(201,121,58,0.3)', borderRadius: 7,
              color: '#C9793A', fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>
              Simulate sign-in →
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={usePassword ? handlePassword : handleMagic}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#8B9099', marginBottom: 6, fontWeight: 500 }}>Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@studio.io"
                  required
                  style={{
                    width: '100%', padding: '11px 14px',
                    background: '#23262C',
                    border: '1px solid rgba(242,240,234,0.1)',
                    borderRadius: 7, color: '#F2F0EA', fontSize: 14,
                    fontFamily: 'Inter, sans-serif', outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {usePassword && (
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#8B9099', marginBottom: 6, fontWeight: 500 }}>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    style={{
                      width: '100%', padding: '11px 14px',
                      background: '#23262C',
                      border: '1px solid rgba(242,240,234,0.1)',
                      borderRadius: 7, color: '#F2F0EA', fontSize: 14,
                      fontFamily: 'Inter, sans-serif', outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              )}

              {!usePassword && <div style={{ marginBottom: 20 }} />}

              <button type="submit" style={{
                width: '100%', padding: '12px',
                background: '#C9793A', border: 'none', borderRadius: 7,
                color: '#F2F0EA', fontSize: 14, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                marginBottom: 12,
              }}>
                {usePassword ? (mode === 'login' ? 'Sign in' : 'Create account') : 'Send magic link'}
              </button>
            </form>

            <button
              onClick={() => setUsePassword(!usePassword)}
              style={{
                width: '100%', padding: '10px',
                background: 'transparent', border: '1px solid rgba(242,240,234,0.1)',
                borderRadius: 7, color: '#8B9099', fontSize: 13,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}
            >
              {usePassword ? 'Use magic link instead' : 'Use password instead'}
            </button>

            <div style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: '#8B9099' }}>
              {mode === 'login' ? (
                <>No account? <button onClick={() => navigate('signup')} style={{ background: 'none', border: 'none', color: '#C9793A', cursor: 'pointer', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>Start free trial</button></>
              ) : (
                <>Have an account? <button onClick={() => navigate('login')} style={{ background: 'none', border: 'none', color: '#C9793A', cursor: 'pointer', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>Sign in</button></>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
