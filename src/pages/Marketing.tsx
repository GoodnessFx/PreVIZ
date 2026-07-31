import { useState, useEffect, useRef } from 'react'
import Iris from '../components/Iris'

type Page = string
interface Props { navigate: (p: Page) => void }

function IrisSpinner({ size = 40, progress = 0.5 }: { size?: number; progress?: number }) {
  return <Iris size={size} progress={progress} spinning />
}

export default function Marketing({ navigate }: Props) {
  const [scrollY, setScrollY] = useState(0)
  const [scrub, setScrub] = useState(0)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrollY(window.scrollY)
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect()
        const h = heroRef.current.offsetHeight
        const progress = Math.max(0, Math.min(1, -rect.top / (h * 0.6)))
        setScrub(progress)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navOpaque = scrollY > 60

  return (
    <div style={{ background: '#14161A', color: '#F2F0EA', fontFamily: 'Inter, sans-serif', overflowX: 'hidden' }}>

      {/* Nav */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        padding: '0 48px',
        height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: navOpaque ? 'rgba(20,22,26,0.95)' : 'transparent',
        backdropFilter: navOpaque ? 'blur(12px)' : 'none',
        borderBottom: navOpaque ? '1px solid rgba(242,240,234,0.08)' : 'none',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Iris size={28} progress={0.75} />
          <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 20, fontWeight: 500, letterSpacing: '-0.01em' }}>PreViz</span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {['Pricing', 'Industries', 'Examples'].map(l => (
            <a key={l} href="#" style={{ fontSize: 14, color: '#8B9099', textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F2F0EA')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8B9099')}
            >{l}</a>
          ))}
        </nav>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => navigate('login')} style={{
            padding: '8px 18px', background: 'transparent',
            border: '1px solid rgba(242,240,234,0.2)', borderRadius: 7,
            color: '#F2F0EA', fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>Log in</button>
          <button onClick={() => navigate('signup')} style={{
            padding: '8px 18px', background: '#C9793A',
            border: 'none', borderRadius: 7,
            color: '#F2F0EA', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>Start free trial</button>
        </div>
      </header>

      {/* Hero */}
      <section ref={heroRef} style={{ minHeight: '160vh', position: 'relative' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          {/* Background iris glow */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(201,121,58,${0.04 + scrub * 0.08}) 0%, transparent 70%)`,
            pointerEvents: 'none',
          }} />

          {/* Grid lines */}
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.04,
            backgroundImage: 'linear-gradient(rgba(242,240,234,1) 1px, transparent 1px), linear-gradient(90deg, rgba(242,240,234,1) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
            pointerEvents: 'none',
          }} />

          {/* Large aperture iris in center */}
          <div style={{
            position: 'absolute',
            opacity: 0.06 + scrub * 0.04,
            transform: `scale(${0.8 + scrub * 0.5}) rotate(${scrub * 15}deg)`,
            transition: 'none',
          }}>
            <Iris size={700} progress={scrub} color="#C9793A" />
          </div>

          {/* Content */}
          <div style={{ position: 'relative', textAlign: 'center', maxWidth: 780, padding: '0 24px' }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11, color: '#3EA39A',
              letterSpacing: '0.12em', marginBottom: 24,
              opacity: Math.max(0, 1 - scrub * 3),
            }}>
              SCROLL-SCRUB PREVIEWS — FOR ARCHITECTS, DEVELOPERS & CREATIVES
            </div>

            <h1 style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(48px, 8vw, 96px)',
              fontWeight: 500,
              letterSpacing: '-0.02em',
              lineHeight: 1.05,
              margin: '0 0 28px',
              opacity: Math.max(0, 1 - scrub * 2),
              transform: `translateY(${scrub * -40}px)`,
            }}>
              Let your work<br />
              <em style={{ fontStyle: 'italic', color: '#C9793A' }}>reveal itself.</em>
            </h1>

            <p style={{
              fontSize: 18, color: '#8B9099', lineHeight: 1.65,
              maxWidth: 520, margin: '0 auto 40px',
              opacity: Math.max(0, 1 - scrub * 2.5),
              transform: `translateY(${scrub * -20}px)`,
            }}>
              Transform any video or image sequence into a cinematic scroll-scrub experience.
              Share a link — clients experience the journey, not just the result.
            </p>

            <div style={{
              display: 'flex', gap: 14, justifyContent: 'center',
              opacity: Math.max(0, 1 - scrub * 3),
            }}>
              <button onClick={() => navigate('signup')} style={{
                padding: '14px 32px', background: '#C9793A',
                border: 'none', borderRadius: 8,
                color: '#F2F0EA', fontSize: 15, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                boxShadow: '0 0 32px rgba(201,121,58,0.3)',
              }}>Upload your first video</button>
              <button onClick={() => navigate('showcase')} style={{
                padding: '14px 32px', background: 'transparent',
                border: '1px solid rgba(242,240,234,0.15)', borderRadius: 8,
                color: '#F2F0EA', fontSize: 15, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}>See an example</button>
            </div>

            {/* Scroll cue iris */}
            <div style={{
              marginTop: 56,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              opacity: Math.max(0, 1 - scrub * 5),
            }}>
              <Iris size={32} progress={0.3 + Math.sin(Date.now() / 800) * 0.1} />
              <span style={{ fontSize: 11, color: '#8B9099', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em' }}>SCROLL TO REVEAL</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '120px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: 72 }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>
            HOW IT WORKS
          </div>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 500, letterSpacing: '-0.01em', margin: 0 }}>
            Three steps to a<br />client-ready preview.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
          {[
            { num: '01', title: 'Upload your video', body: 'Drop in a video file or image sequence. PreViz extracts frames automatically — no render farm required.', icon: '↑' },
            { num: '02', title: 'Place your overlays', body: 'Drag timeline markers to set where each annotation, spec label, or callout appears during the scroll.', icon: '◎' },
            { num: '03', title: 'Share the link', body: "Your client opens it on any device. They scrub through the experience at their own pace. You look like you made magic.", icon: '→' },
          ].map(({ num, title, body, icon }) => (
            <div key={num} style={{
              padding: '48px 36px',
              background: '#1C1F24',
              borderRadius: num === '01' ? '10px 0 0 10px' : num === '03' ? '0 10px 10px 0' : 0,
              position: 'relative',
            }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 24 }}>{num}</div>
              <div style={{ fontSize: 28, marginBottom: 16, color: '#C9793A' }}>{icon}</div>
              <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 500, margin: '0 0 12px', letterSpacing: '-0.01em' }}>{title}</h3>
              <p style={{ fontSize: 15, color: '#8B9099', lineHeight: 1.65, margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section style={{ padding: '80px 48px', borderTop: '1px solid rgba(242,240,234,0.08)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>BUILT FOR</div>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(28px, 3vw, 44px)', fontWeight: 500, letterSpacing: '-0.01em', margin: '0 0 48px' }}>
            Every studio that values<br />the reveal.
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
            {[
              { industry: 'Architecture', img: 'photo-1487958449943-2429e8be8625', tagline: 'Take clients through the design evolution, not just the final render.' },
              { industry: 'Real Estate', img: 'photo-1600607687939-ce8a6c25118c', tagline: 'Listings that move — literally. 6x more time on page.' },
              { industry: 'Hospitality', img: 'photo-1566073771259-6a8506099945', tagline: 'A property tour guests can control from their inbox.' },
            ].map(({ industry, img, tagline }) => (
              <div key={industry} style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, aspectRatio: '4/3' }}>
                <img
                  src={`https://images.unsplash.com/${img}?w=600&h=450&fit=crop&auto=format`}
                  alt={industry}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(0.4)' }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(20,22,26,0.9) 0%, transparent 50%)',
                  display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                  padding: 28,
                }}>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>{industry.toUpperCase()}</div>
                  <p style={{ fontFamily: 'Fraunces, serif', fontSize: 18, fontWeight: 400, margin: 0, lineHeight: 1.4 }}>{tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '120px 48px', borderTop: '1px solid rgba(242,240,234,0.08)' }} id="pricing">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>PRICING</div>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 500, letterSpacing: '-0.01em', margin: 0 }}>
              Pay for what you use.<br />Own what you share.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
            {[
              {
                tier: 'Starter', price: '$29', per: '/mo',
                specs: [['5 projects', '10GB storage', '2 team seats', 'All preset packs']],
                cta: 'Start free trial', highlight: false,
              },
              {
                tier: 'Growth', price: '$79', per: '/mo',
                specs: [['25 projects', '100GB storage', '10 team seats', 'Custom branding', 'Analytics']],
                cta: 'Start free trial', highlight: true,
              },
              {
                tier: 'Agency', price: '$199', per: '/mo',
                specs: [['Unlimited projects', '500GB storage', 'Unlimited seats', 'Custom domain', 'White-label']],
                cta: 'Contact sales', highlight: false,
              },
            ].map(({ tier, price, per, specs, cta, highlight }) => (
              <div key={tier} style={{
                padding: '40px 32px',
                background: highlight ? '#1C1F24' : 'transparent',
                border: highlight ? '1px solid rgba(201,121,58,0.4)' : '1px solid rgba(242,240,234,0.08)',
                borderRadius: 10,
                position: 'relative',
              }}>
                {highlight && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: '#C9793A', borderRadius: 100,
                    padding: '3px 14px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em',
                  }}>RECOMMENDED</div>
                )}
                <div style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500, marginBottom: 4 }}>{tier}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 28 }}>
                  <span style={{ fontFamily: 'Fraunces, serif', fontSize: 44, fontWeight: 500 }}>{price}</span>
                  <span style={{ color: '#8B9099', fontSize: 14, fontFamily: 'JetBrains Mono, monospace' }}>{per}</span>
                </div>

                <div style={{ borderTop: '1px solid rgba(242,240,234,0.08)', paddingTop: 24, marginBottom: 28 }}>
                  {specs[0].map(s => (
                    <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <span style={{ color: '#3EA39A', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>—</span>
                      <span style={{ fontSize: 14, color: '#3EA39A', fontFamily: 'JetBrains Mono, monospace' }}>{s}</span>
                    </div>
                  ))}
                </div>

                <button onClick={() => navigate('signup')} style={{
                  width: '100%',
                  padding: '12px',
                  background: highlight ? '#C9793A' : 'transparent',
                  border: highlight ? 'none' : '1px solid rgba(242,240,234,0.2)',
                  borderRadius: 7,
                  color: '#F2F0EA', fontSize: 13, fontWeight: highlight ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                }}>{cta}</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section style={{ padding: '80px 48px', borderTop: '1px solid rgba(242,240,234,0.08)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 48, textAlign: 'center' }}>FROM STUDIOS USING PREVIZ</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { quote: "Clients used to ask for 'just one more render.' Now they scroll through the whole journey themselves. The conversation changed completely.", name: 'Mara Okonkwo', role: 'Principal, Okonkwo Studio', industry: 'Architecture' },
              { quote: "We send a PreViz link the same day we close a listing. Buyers spend 4 minutes with it on average. Nothing else comes close.", name: 'Devon Ashford', role: 'Listing Director, Ashford & Co', industry: 'Real Estate' },
              { quote: "Every hospitality pitch we do now includes a scroll preview of the renovation. It's become our differentiator.", name: 'Sylvia Park', role: 'Creative Director, Park Hospitality', industry: 'Hospitality' },
            ].map(({ quote, name, role, industry }) => (
              <div key={name} style={{ padding: '32px', background: '#1C1F24', borderRadius: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>{industry.toUpperCase()}</div>
                <p style={{ fontFamily: 'Fraunces, serif', fontSize: 17, fontStyle: 'italic', lineHeight: 1.6, margin: '0 0 24px', color: '#F2F0EA' }}>"{quote}"</p>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{name}</div>
                <div style={{ fontSize: 12, color: '#8B9099' }}>{role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section style={{ padding: '100px 48px', textAlign: 'center', borderTop: '1px solid rgba(242,240,234,0.08)' }}>
        <Iris size={56} progress={0.8} />
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(32px, 4vw, 56px)', fontWeight: 500, letterSpacing: '-0.01em', margin: '32px 0 16px' }}>
          Ready to change how<br />clients see your work?
        </h2>
        <p style={{ fontSize: 16, color: '#8B9099', marginBottom: 36 }}>14-day free trial. No credit card required.</p>
        <button onClick={() => navigate('signup')} style={{
          padding: '16px 40px', background: '#C9793A', border: 'none', borderRadius: 8,
          color: '#F2F0EA', fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          boxShadow: '0 0 48px rgba(201,121,58,0.3)',
        }}>Upload your first video</button>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 48px', borderTop: '1px solid rgba(242,240,234,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Iris size={20} progress={0.75} />
          <span style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 500 }}>PreViz</span>
        </div>
        <div style={{ fontSize: 12, color: '#8B9099' }}>© 2026 PreViz Inc. All rights reserved.</div>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Privacy', 'Terms', 'Contact'].map(l => (
            <a key={l} href="#" style={{ fontSize: 12, color: '#8B9099', textDecoration: 'none' }}>{l}</a>
          ))}
        </div>
      </footer>
    </div>
  )
}
