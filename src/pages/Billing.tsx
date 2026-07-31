import { useState } from 'react'

const plans = [
  { id: 'starter', name: 'Starter', price: 29, projects: 5, storage: 10, seats: 2 },
  { id: 'growth', name: 'Growth', price: 79, projects: 25, storage: 100, seats: 10 },
  { id: 'agency', name: 'Agency', price: 199, projects: Infinity, storage: 500, seats: Infinity },
]

export default function Billing() {
  const [currentPlan] = useState('growth')
  const [confirmDowngrade, setConfirmDowngrade] = useState<string | null>(null)

  const usage = { projects: 5, storage: 24.3, seats: 3 }

  return (
    <div style={{ padding: '48px 48px', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', minHeight: '100vh', maxWidth: 900 }}>
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>BILLING</div>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, margin: 0, letterSpacing: '-0.01em' }}>Plan & usage.</h1>
      </div>

      {/* Current usage */}
      <div style={{ background: '#1C1F24', borderRadius: 10, padding: '28px 32px', marginBottom: 24, border: '1px solid rgba(242,240,234,0.08)' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 20 }}>CURRENT USAGE — GROWTH PLAN</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {[
            { label: 'Projects', used: usage.projects, limit: 25, unit: '' },
            { label: 'Storage', used: usage.storage, limit: 100, unit: ' GB' },
            { label: 'Team seats', used: usage.seats, limit: 10, unit: '' },
          ].map(({ label, used, limit, unit }) => {
            const pct = (used / limit) * 100
            return (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: '#8B9099' }}>{label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#3EA39A' }}>
                    {used}{unit} / {limit}{unit}
                  </span>
                </div>
                <div style={{ height: 4, background: 'rgba(242,240,234,0.08)', borderRadius: 2 }}>
                  <div style={{
                    height: '100%', borderRadius: 2,
                    width: `${pct}%`,
                    background: pct > 85 ? '#E05252' : pct > 65 ? '#C9793A' : '#3EA39A',
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Next invoice */}
      <div style={{ background: '#1C1F24', borderRadius: 10, padding: '24px 32px', marginBottom: 32, border: '1px solid rgba(242,240,234,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 4 }}>NEXT INVOICE</div>
          <div style={{ fontFamily: 'Fraunces, serif', fontSize: 24, fontWeight: 500 }}>$79.00</div>
          <div style={{ fontSize: 13, color: '#8B9099', marginTop: 2 }}>Due August 1, 2026 · Visa ending 4242</div>
        </div>
        <button style={{ padding: '8px 18px', background: 'transparent', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 7, color: '#F2F0EA', fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
          Update payment method
        </button>
      </div>

      {/* Plans */}
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 16 }}>CHANGE PLAN</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {plans.map(plan => {
          const isCurrent = plan.id === currentPlan
          return (
            <div key={plan.id} style={{
              padding: '24px',
              background: isCurrent ? 'rgba(201,121,58,0.06)' : '#1C1F24',
              border: `1px solid ${isCurrent ? 'rgba(201,121,58,0.4)' : 'rgba(242,240,234,0.08)'}`,
              borderRadius: 10,
            }}>
              {isCurrent && (
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#C9793A', letterSpacing: '0.1em', marginBottom: 8 }}>CURRENT PLAN</div>
              )}
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500, marginBottom: 4 }}>{plan.name}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 16 }}>
                <span style={{ fontFamily: 'Fraunces, serif', fontSize: 28, fontWeight: 500 }}>${plan.price}</span>
                <span style={{ color: '#8B9099', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>/mo</span>
              </div>
              <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  `${plan.projects === Infinity ? 'Unlimited' : plan.projects} projects`,
                  `${plan.storage} GB storage`,
                  `${plan.seats === Infinity ? 'Unlimited' : plan.seats} seats`,
                ].map(f => (
                  <div key={f} style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: '#3EA39A' }}>— {f}</div>
                ))}
              </div>
              {!isCurrent && (
                <>
                  {confirmDowngrade === plan.id ? (
                    <div>
                      <p style={{ fontSize: 12, color: '#E05252', marginBottom: 10, lineHeight: 1.5 }}>
                        Downgrading to {plan.name} will remove access to projects over the {plan.projects}-project limit. This happens at your next billing date.
                      </p>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => setConfirmDowngrade(null)} style={{ flex: 1, padding: '7px', background: 'transparent', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 5, color: '#8B9099', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Cancel</button>
                        <button style={{ flex: 1, padding: '7px', background: 'rgba(224,82,82,0.15)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 5, color: '#E05252', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Confirm downgrade</button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => plan.price < 79 ? setConfirmDowngrade(plan.id) : undefined}
                      style={{
                        width: '100%', padding: '9px',
                        background: plan.price > 79 ? '#C9793A' : 'transparent',
                        border: plan.price > 79 ? 'none' : '1px solid rgba(242,240,234,0.15)',
                        borderRadius: 6, color: '#F2F0EA', fontSize: 12,
                        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {plan.price > 79 ? 'Upgrade to ' + plan.name : 'Downgrade to ' + plan.name}
                    </button>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Invoice history */}
      <div style={{ marginTop: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B9099', letterSpacing: '0.1em', marginBottom: 16 }}>INVOICE HISTORY</div>
        <div style={{ border: '1px solid rgba(242,240,234,0.08)', borderRadius: 10, overflow: 'hidden' }}>
          {[
            { date: 'Jul 1, 2026', amount: '$79.00', status: 'Paid' },
            { date: 'Jun 1, 2026', amount: '$79.00', status: 'Paid' },
            { date: 'May 1, 2026', amount: '$29.00', status: 'Paid' },
          ].map((inv, i, arr) => (
            <div key={inv.date} style={{
              display: 'grid', gridTemplateColumns: '1fr auto auto',
              alignItems: 'center', gap: 16, padding: '14px 24px',
              borderBottom: i < arr.length - 1 ? '1px solid rgba(242,240,234,0.06)' : 'none',
            }}>
              <span style={{ fontSize: 13 }}>{inv.date}</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#3EA39A' }}>{inv.amount}</span>
              <a href="#" style={{ fontSize: 12, color: '#8B9099', textDecoration: 'none' }}>Download PDF</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
