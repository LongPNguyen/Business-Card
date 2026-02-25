'use client'

import { useEffect, useState } from 'react'

export default function HomePage() {
  const [p, setP] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
    let snapTimeout: NodeJS.Timeout
    const sections = [0, 0.12, 0.35, 0.55, 0.75, 0.92] // snap points
    
    const onScroll = () => {
      const h = Math.max(1, document.body.scrollHeight - window.innerHeight)
      const newP = window.scrollY / h
      setP(newP)
      
      // Snap after scrolling stops
      clearTimeout(snapTimeout)
      snapTimeout = setTimeout(() => {
        const closest = sections.reduce((a, b) => 
          Math.abs(b - newP) < Math.abs(a - newP) ? b : a
        )
        if (Math.abs(closest - newP) > 0.02 && Math.abs(closest - newP) < 0.12) {
          window.scrollTo({ top: closest * h, behavior: 'smooth' })
        }
      }, 150)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(snapTimeout)
    }
  }, [])

  if (!ready) return <div style={{ minHeight: '100vh', background: '#030712' }} />

  const mix = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))

  // Clear sections - content changes AFTER zoom completes
  let rx = 0, ry = 0, sc = 1, tx = 0, ty = 0
  let cardOpacity = 0
  let hookOpacity = 0
  let contentKey = 'intro' // intro, founder, services, contact
  let sectionTitle = ''

  if (p < 0.10) {
    // Hook
    hookOpacity = 1
    cardOpacity = 0
    sectionTitle = ''
    contentKey = 'intro'
  }
  else if (p < 0.18) {
    // Card enters
    const t = (p - 0.10) / 0.08
    hookOpacity = mix(1, 0, t)
    cardOpacity = mix(0, 1, t)
    rx = mix(60, 5, t)
    ry = mix(-90, 0, t)
    sc = mix(0.5, 1, t)
    sectionTitle = 'CLIENT ACQUISITION — HOOK'
    contentKey = 'intro'
  }
  else if (p < 0.35) {
    // Dwell on intro
    cardOpacity = 1
    rx = 5; ry = 0; sc = 1
    sectionTitle = 'CLIENT ACQUISITION — HOOK'
    contentKey = 'intro'
  }
  else if (p < 0.42) {
    // Zoom transition (content stays as intro during zoom)
    const t = (p - 0.35) / 0.07
    cardOpacity = 1
    rx = mix(5, 18, t)
    ry = mix(0, -30, t)
    sc = mix(1, 2, t)
    tx = mix(0, 80, t)
    ty = mix(0, 60, t)
    sectionTitle = '' // No title during transition
    contentKey = 'intro' // Keep intro until zoom completes
  }
  else if (p < 0.55) {
    // Dwell on founder
    cardOpacity = 1
    rx = 18; ry = -30; sc = 2; tx = 80; ty = 60
    sectionTitle = 'WHY CLIENTS HIRE ME'
    contentKey = 'founder'
  }
  else if (p < 0.62) {
    // Zoom transition to services
    const t = (p - 0.55) / 0.07
    cardOpacity = 1
    rx = mix(18, 5, t)
    ry = mix(-30, 0, t)
    sc = mix(2, 1.5, t)
    tx = mix(80, 0, t)
    ty = mix(60, 20, t)
    sectionTitle = ''
    contentKey = 'founder'
  }
  else if (p < 0.75) {
    // Dwell on services - centered, slight tilt, readable scale
    cardOpacity = 1
    rx = 5; ry = 0; sc = 1.5; tx = 0; ty = 20
    sectionTitle = 'HOW I GET YOU LEADS'
    contentKey = 'services'
  }
  else if (p < 0.85) {
    // Flip transition
    const t = (p - 0.75) / 0.10
    cardOpacity = 1
    rx = mix(5, 180, t)
    ry = mix(0, 0, t)
    sc = mix(1.5, 1, t)
    tx = mix(0, 0, t)
    ty = mix(20, 0, t)
    sectionTitle = ''
    contentKey = 'services'
  }
  else {
    // Contact
    cardOpacity = 1
    rx = 180; ry = 0; sc = 1.1
    sectionTitle = 'BOOK YOUR GROWTH CALL'
    contentKey = 'contact'
  }

  return (
    <div style={{ background: '#030712', minHeight: '500vh' }}>
      <div style={{
        position: 'sticky', top: 0, height: '100vh', width: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
      }}>
        {/* Hook */}
        {hookOpacity > 0 && (
          <div style={{
            position: 'absolute',
            opacity: hookOpacity,
            transition: 'opacity 0.4s',
            textAlign: 'center',
            padding: 20
          }}>
            <div style={{ fontSize: 12, letterSpacing: 4, color: '#64748b', marginBottom: 16 }}>INTRODUCING</div>
            <div style={{ fontSize: 32, fontWeight: 600, color: '#f1f5f9', marginBottom: 12 }}>The Client Acquisition Card</div>
            <div style={{ fontSize: 15, color: '#94a3b8' }}>Scroll through the conversation</div>
          </div>
        )}

        {/* Section Title */}
        {sectionTitle && (
          <div style={{
            position: 'absolute', top: 28, left: '50%', transform: 'translateX(-50%)',
            fontSize: 24, letterSpacing: 1.5, color: '#e2e8f0', fontWeight: 800, textTransform: 'uppercase',
            textAlign: 'center', textShadow: '0 6px 24px rgba(0,0,0,0.45)',
            transition: 'opacity 0.3s',
            opacity: 1
          }}>{sectionTitle}</div>
        )}

        {/* Card */}
        <div style={{ 
          perspective: 1200,
          opacity: cardOpacity,
          transition: 'opacity 0.3s'
        }}>
          <div style={{
            width: 340, height: 200,
            transformStyle: 'preserve-3d',
            transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
            transition: 'transform 0.2s ease-out'
          }}>
            {/* FRONT */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 16, padding: 24,
              backfaceVisibility: 'hidden', transform: 'translateZ(5px)',
              background: 'linear-gradient(150deg, #1e293b, #0f172a)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'white'
            }}>
              {/* Intro content */}
              {contentKey === 'intro' && (
                <>
                  <div>
                    <div style={{ fontSize: 9, letterSpacing: 3, color: '#64748b', marginBottom: 6 }}>LONG NGUYEN</div>
                    <div style={{ fontSize: 24, fontWeight: 600 }}>Digital Growth</div>
                    <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Strategy & Design</div>
                  </div>
                  <div style={{ position: 'absolute', bottom: 24, left: 24 }}>
                    <div style={{ fontSize: 15, fontWeight: 500 }}>I build websites that bring you qualified leads.</div>
                    <div style={{ fontSize: 10, color: '#475569', marginTop: 4 }}>bc.post2site.com</div>
                  </div>
                </>
              )}

              {/* Founder content */}
              {contentKey === 'founder' && (
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                  <div style={{ fontSize: 9, letterSpacing: 3, color: '#64748b', marginBottom: 8 }}>FOUNDER</div>
                  <div style={{ fontSize: 26, fontWeight: 600, marginBottom: 8 }}>Long Nguyen</div>
                  <div style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.6 }}>
                    I help local businesses attract better prospects and turn traffic into booked calls.
                  </div>
                </div>
              )}

              {/* Services content */}
              {contentKey === 'services' && (
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {[
                      { icon: '◈', label: 'Conversion Website', sub: 'Pages built to generate inquiries' },
                      { icon: '◇', label: 'Offer Positioning', sub: 'Clear message that attracts buyers' },
                      { icon: '⬡', label: 'Lead Funnel', sub: 'CTA flow from visitor to call' }
                    ].map((s, i) => (
                      <div key={s.label} style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '8px 12px',
                        background: `linear-gradient(135deg, rgba(255,255,255,${0.04 + i * 0.01}), rgba(255,255,255,0.02))`,
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.08)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)'
                      }}>
                        <span style={{ 
                          fontSize: 16, color: '#64748b',
                          width: 24, textAlign: 'center'
                        }}>{s.icon}</span>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#f1f5f9' }}>{s.label}</div>
                          <div style={{ fontSize: 9, color: '#475569', marginTop: 1 }}>{s.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Logo */}
              <div style={{
                position: 'absolute', top: 24, right: 24,
                width: 44, height: 44, borderRadius: 12,
                background: 'linear-gradient(135deg, #334155, #1e293b)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(255,255,255,0.1)',
                fontSize: 14, fontWeight: 700
              }}>LN</div>
            </div>

            {/* BACK */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 16, padding: 20,
              backfaceVisibility: 'hidden', transform: 'rotateX(180deg) translateZ(5px)',
              background: 'linear-gradient(165deg, #ffffff, #f1f5f9)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,1)',
              color: '#0f172a',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              overflow: 'hidden'
            }}>
              {/* Subtle pattern overlay */}
              <div style={{
                position: 'absolute', inset: 0, opacity: 0.03,
                backgroundImage: 'radial-gradient(circle at 1px 1px, #000 1px, transparent 0)',
                backgroundSize: '20px 20px'
              }} />
              
              {/* Top section */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                  fontSize: 16, fontWeight: 600, color: 'white', letterSpacing: 1
                }}>LN</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: -0.3 }}>Long Nguyen</div>
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 2, letterSpacing: 0.5 }}>Digital Growth Partner</div>
                </div>
              </div>

              {/* Contact details */}
              <div style={{ position: 'relative', display: 'flex', gap: 16, fontSize: 10, color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ opacity: 0.6 }}>✉</span>
                  <span>long@longnguyenofficial.com</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ opacity: 0.6 }}>⌘</span>
                  <span>longnguyenofficial.com</span>
                </div>
              </div>

              {/* CTA */}
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input placeholder="your@email.com" style={{
                    flex: 1, padding: '12px 14px', fontSize: 12,
                    border: 'none', borderRadius: 8, outline: 'none',
                    background: 'rgba(15,23,42,0.05)',
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)'
                  }} />
                  <button style={{
                    padding: '12px 18px', fontSize: 11, fontWeight: 600, letterSpacing: 0.5,
                    background: 'linear-gradient(145deg, #1e293b, #0f172a)', color: 'white',
                    border: 'none', borderRadius: 8,
                    boxShadow: '0 2px 8px rgba(15,23,42,0.3)'
                  }}>Book Call</button>
                </div>
              </div>
            </div>

            {/* Edges */}
            <div style={{ position: 'absolute', left: -5, top: 0, width: 10, height: '100%', background: '#12121d', transform: 'rotateY(-90deg)', transformOrigin: 'right' }} />
            <div style={{ position: 'absolute', right: -5, top: 0, width: 10, height: '100%', background: '#12121d', transform: 'rotateY(90deg)', transformOrigin: 'left' }} />
            <div style={{ position: 'absolute', top: -5, left: 0, width: '100%', height: 10, background: '#12121d', transform: 'rotateX(90deg)', transformOrigin: 'bottom' }} />
            <div style={{ position: 'absolute', bottom: -5, left: 0, width: '100%', height: 10, background: '#12121d', transform: 'rotateX(-90deg)', transformOrigin: 'top' }} />
          </div>
        </div>

        {/* Progress */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: '#1e293b' }}>
          <div style={{ height: '100%', width: `${p * 100}%`, background: '#475569' }} />
        </div>
      </div>
    </div>
  )
}
