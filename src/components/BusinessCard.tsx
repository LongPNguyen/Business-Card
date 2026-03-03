'use client'

import { useEffect, useState } from 'react'

const colors = {
  primary: '#0D0D12',
  accent: '#C9A84C',
  text: '#F8F6F3',
  textMuted: '#94a3b8',
  border: 'rgba(201,168,76,0.2)'
}

const cardThemes = {
  intro: {
    front: 'linear-gradient(160deg, #e8d48b 0%, #c9a227 25%, #d4b84a 50%, #c9a227 75%, #a88a1c 100%)',
    textColor: '#1a1409',
    accentText: '#8b7314'
  },
  founder: {
    front: 'linear-gradient(160deg, #e8c4b8 0%, #c9846a 25%, #d4a088 50%, #c9846a 75%, #a86b52 100%)',
    textColor: '#1a1210',
    accentText: '#8b5c4a'
  },
  services: {
    front: 'linear-gradient(160deg, #c8d4e8 0%, #8ba3c9 25%, #a0b8d4 50%, #8ba3c9 75%, #6a84a8 100%)',
    textColor: '#0f1318',
    accentText: '#4a6080'
  }
}

export default function BusinessCard() {
  const [p, setP] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState<boolean | null>(null)
  const [showContactForm, setShowContactForm] = useState(false)

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 768)
    const onScroll = () => {
      const h = Math.max(1, document.body.scrollHeight - window.innerHeight)
      const progress = Math.max(0, Math.min(1, window.scrollY / h))
      setP(progress)
      setScrolled(window.scrollY > 50)
    }
    onResize()
    onScroll()
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  if (mobile === null) return <div style={{ minHeight: '100vh', background: colors.primary }} />

  const progress = p

  const mix = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))
  const leadWebhookUrl = process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL || 'https://formsubmit.co/long@longnguyenofficial.com'
  const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https%3A%2F%2Fbc.post2site.com'

  const goToPhase = (phase: number) => {
    const h = Math.max(1, document.body.scrollHeight - window.innerHeight)
    window.scrollTo({ top: phase * h, behavior: 'smooth' })
  }

  let rx = 0, ry = 0, sc = 1, tx = 0, ty = 0
  let cardOpacity = 0, hookOpacity = 0
  let contentKey = 'intro'
  let sectionLabel = ''
  let cardWidth = mobile ? 260 : 520
  let cardHeight = mobile ? 400 : 300
  let currentTheme = cardThemes.intro

  if (progress < 0.06) {
    hookOpacity = 1; cardOpacity = 0
  } else if (progress < 0.14) {
    const t = (progress - 0.06) / 0.08
    hookOpacity = mix(1, 0, t); cardOpacity = mix(0, 1, t)
    rx = mix(50, 5, t); ry = mix(-45, 0, t); sc = mix(0.5, 1, t); ty = mix(160, 0, t)
  } else if (progress < 0.28) {
    cardOpacity = 1; rx = 5; ry = 0; sc = 1
    sectionLabel = 'WHO I AM'; contentKey = 'intro'
  } else if (progress < 0.36) {
    const t = (progress - 0.28) / 0.08
    cardOpacity = 1; rx = mix(5, 12, t); ry = mix(0, -20, t); sc = mix(1, 1.1, t)
    contentKey = t > 0.5 ? 'founder' : 'intro'
    currentTheme = cardThemes.founder
  } else if (progress < 0.50) {
    cardOpacity = 1; rx = 12; ry = -20; sc = 1.1
    sectionLabel = 'WHAT I DO'; contentKey = 'founder'
    currentTheme = cardThemes.founder
  } else if (progress < 0.58) {
    const t = (progress - 0.50) / 0.08
    cardOpacity = 1; rx = mix(12, 8, t); ry = mix(-20, 15, t); sc = mix(1.1, 1.05, t)
    contentKey = t > 0.5 ? 'services' : 'founder'
    currentTheme = cardThemes.services
  } else if (progress < 0.72) {
    cardOpacity = 1; rx = 8; ry = 15; sc = 1.05
    sectionLabel = 'HOW I HELP'; contentKey = 'services'
    currentTheme = cardThemes.services
  } else if (progress < 0.82) {
    const t = (progress - 0.72) / 0.10
    cardOpacity = 1; rx = mix(8, 180, t); ry = mix(15, 0, t); sc = mix(1.02, mobile ? 1.0 : 0.98, t)
    contentKey = 'services'
    cardWidth = mix(mobile ? 260 : 520, mobile ? 300 : 860, t)
    cardHeight = mix(mobile ? 400 : 300, mobile ? 520 : 460, t)
  } else {
    cardOpacity = 1; rx = 180; ry = 0; sc = mobile ? 1 : 1.02
    sectionLabel = 'GET IN TOUCH'; contentKey = 'contact'
    cardWidth = mobile ? 300 : 860; cardHeight = mobile ? 520 : 460; ty = mobile ? 0 : -12
  }

  return (
    <div style={{ background: colors.primary, color: colors.text, fontFamily: "'Inter', sans-serif" }}>
      <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999, opacity: 0.04 }}>
        <filter id="noise"><feTurbulence baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      <nav style={{
        position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
        padding: '10px 20px', borderRadius: 50, zIndex: 100,
        background: scrolled ? 'rgba(13,13,18,0.9)' : 'rgba(13,13,18,0.4)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${scrolled ? colors.border : 'rgba(255,255,255,0.08)'}`,
        transition: 'all 0.3s ease',
        display: 'flex', alignItems: 'center', gap: mobile ? 12 : 24
      }}>
        <span style={{ fontWeight: 700, letterSpacing: -0.5, fontSize: 14 }}>Long Nguyen</span>
        {!mobile && (
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {[
              { label: 'Who I Am', phase: 0.20 },
              { label: 'What I Do', phase: 0.44 },
              { label: 'How I Help', phase: 0.62 },
              { label: 'Contact', phase: 0.92 },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => goToPhase(item.phase)}
                style={{
                  background: 'transparent', border: 'none', color: colors.textMuted,
                  fontSize: 12, cursor: 'pointer', padding: 0
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        <button onClick={() => goToPhase(0.92)} style={{
          background: colors.accent, color: colors.primary, border: 'none',
          padding: '8px 16px', borderRadius: 25, fontSize: 12, fontWeight: 600, cursor: 'pointer'
        }}>Book a Call</button>
      </nav>



      <div style={{ minHeight: '600vh' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh', width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible'
        }}>

          {hookOpacity > 0 && (
            <div style={{ position: 'absolute', zIndex: 30, opacity: hookOpacity, textAlign: 'center', padding: 24, maxWidth: 600 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: colors.accent, marginBottom: 16 }}>KANSAS CITY • WEB DEVELOPER</div>
              <h1 style={{ fontSize: mobile ? 28 : 42, fontWeight: 600, lineHeight: 1.15, marginBottom: 16 }}>
                Websites that turn visitors into{' '}
                <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic', color: colors.accent }}>revenue.</span>
              </h1>
              <p style={{ fontSize: 16, color: '#d1d5db', marginBottom: 24, lineHeight: 1.65 }}>
                Full-stack development + AI automation for local businesses ready to scale.
              </p>
              <div style={{ fontSize: 13, color: colors.textMuted, opacity: 0.7 }}>↓ Scroll to learn more</div>
              {mobile && (
                <div style={{ marginTop: 16, display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'rgba(13,13,18,0.55)', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 10 }}>
                  <img src={qrUrl} alt="QR to bc.post2site.com" style={{ width: 92, height: 92, borderRadius: 8 }} />
                  <span style={{ fontSize: 11, color: '#d1d5db' }}>Scan to open card</span>
                </div>
              )}
            </div>
          )}

          {!mobile && hookOpacity > 0 && (
            <div style={{
              position: 'absolute', right: '7%', top: '52%', transform: 'translateY(-50%)', zIndex: 30,
              opacity: hookOpacity, background: 'rgba(13,13,18,0.55)', border: `1px solid ${colors.border}`,
              borderRadius: 14, padding: 12, textAlign: 'center', backdropFilter: 'blur(12px)'
            }}>
              <img src={qrUrl} alt="QR to bc.post2site.com" style={{ width: 120, height: 120, borderRadius: 10, display: 'block' }} />
              <div style={{ marginTop: 8, fontSize: 12, color: '#d1d5db' }}>Scan to open</div>
            </div>
          )}

          {sectionLabel && cardOpacity > 0.5 && contentKey !== 'contact' && (
            <div style={{
              position: 'absolute', top: mobile ? 'calc(50% - 240px)' : 'calc(50% - 220px)', left: '50%', transform: 'translateX(-50%)',
              fontSize: mobile ? 12 : 14, letterSpacing: 2.2, color: '#f0d98a', fontWeight: 700, opacity: 0.95
            }}>{sectionLabel}</div>
          )}

          {/* Spotlight on floor - shifts with card angle */}
          <div style={{
            position: 'absolute',
            bottom: contentKey === 'contact' ? (mobile ? '18%' : '12%') : (mobile ? '10%' : '10%'),
            left: '50%',
            width: mobile ? 240 : 450,
            height: mobile ? 100 : 180,
            borderRadius: '50%',
            background: `radial-gradient(ellipse, ${contentKey === 'intro' ? 'rgba(201,168,76,0.35)' : contentKey === 'founder' ? 'rgba(201,132,106,0.3)' : 'rgba(139,163,201,0.3)'} 0%, ${contentKey === 'intro' ? 'rgba(201,168,76,0.15)' : contentKey === 'founder' ? 'rgba(201,132,106,0.1)' : 'rgba(139,163,201,0.1)'} 40%, transparent 70%)`,
            filter: 'blur(25px)',
            opacity: cardOpacity,
            transform: `translateX(calc(-50% + ${ry * 2}px)) translateY(${rx * 0.5}px) scale(${sc})`,
            transition: 'background 0.5s ease, transform 0.3s ease-out, opacity 0.3s ease',
            pointerEvents: 'none',
            zIndex: 1
          }} />
          
          {/* Secondary spotlight bloom */}
          <div style={{
            position: 'absolute',
            bottom: contentKey === 'contact' ? (mobile ? '16%' : '10%') : (mobile ? '8%' : '8%'),
            left: '50%',
            width: mobile ? 160 : 320,
            height: mobile ? 60 : 120,
            borderRadius: '50%',
            background: `radial-gradient(ellipse, ${contentKey === 'intro' ? 'rgba(255,240,200,0.5)' : contentKey === 'founder' ? 'rgba(255,220,200,0.4)' : 'rgba(200,220,255,0.4)'} 0%, transparent 60%)`,
            filter: 'blur(15px)',
            opacity: cardOpacity * 0.7,
            transform: `translateX(calc(-50% + ${ry * 2.5}px)) translateY(${rx * 0.3}px) scale(${sc * 0.9})`,
            transition: 'background 0.5s ease, transform 0.3s ease-out, opacity 0.3s ease',
            pointerEvents: 'none',
            zIndex: 1
          }} />

          <div style={{ perspective: 1500, opacity: cardOpacity, position: 'relative', zIndex: 2 }}>
            <div style={{
              width: cardWidth, height: cardHeight,
              transformStyle: 'preserve-3d',
              transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
              transition: 'transform 0.3s ease-out, width 0.3s ease-out, height 0.3s ease-out'
            }}>
              {/* FRONT */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 24,
                backfaceVisibility: 'hidden', transform: 'translateZ(5px)',
                background: currentTheme.front,
                boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.4)',
                overflow: 'hidden', transition: 'background 0.5s ease'
              }}>
                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, transparent 0px, rgba(255,255,255,0.12) 1px, transparent 2px, transparent 4px)', opacity: 0.5 }} />
                <div style={{ position: 'relative', height: '100%', padding: mobile ? 20 : 28, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: currentTheme.textColor }}>
                  {contentKey === 'intro' && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: mobile ? 44 : 64, fontWeight: 300, fontFamily: 'Georgia, serif', letterSpacing: 4 }}>LN</div>
                      <div style={{ fontSize: mobile ? 9 : 11, letterSpacing: 4, marginTop: 12, fontWeight: 600 }}>LONG NGUYEN</div>
                      <div style={{ width: 50, height: 1, background: 'currentColor', opacity: 0.3, margin: '14px auto' }} />
                      <div style={{ fontSize: mobile ? 9 : 10, letterSpacing: 2, opacity: 0.7 }}>DIGITAL GROWTH PARTNER</div>
                    </div>
                  )}
                  {contentKey === 'founder' && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: mobile ? 8 : 9, letterSpacing: 4, opacity: 0.6, marginBottom: 10 }}>I BUILD</div>
                      <div style={{ fontSize: mobile ? 20 : 28, fontFamily: 'Georgia, serif', lineHeight: 1.3 }}>Websites<br/>& Automations</div>
                      <div style={{ width: 40, height: 1, background: 'currentColor', opacity: 0.25, margin: '14px auto' }} />
                      <div style={{ fontSize: mobile ? 10 : 12, letterSpacing: 0.8, opacity: 0.88, lineHeight: 1.6 }}>That convert visitors<br/>into paying customers</div>
                    </div>
                  )}
                  {contentKey === 'services' && (
                    <div style={{ textAlign: 'center', width: '100%' }}>
                      <div style={{ fontSize: mobile ? 7 : 8, letterSpacing: 4, opacity: 0.6, marginBottom: 16 }}>SERVICES</div>
                      {['Conversion Website', 'AI Automation', 'Lead Funnel'].map((s, i) => (
                        <div key={s} style={{
                          fontSize: mobile ? 12 : 14, letterSpacing: 1.4, padding: '12px 0',
                          borderTop: i === 0 ? '1px solid rgba(0,0,0,0.12)' : 'none',
                          borderBottom: '1px solid rgba(0,0,0,0.12)', fontWeight: 500
                        }}>{s.toUpperCase()}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BACK */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 24,
                backfaceVisibility: 'hidden', transform: 'rotateX(180deg) translateZ(5px)',
                background: 'linear-gradient(150deg, #1a1a1a 0%, #0d0d0d 100%)',
                boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
                padding: mobile ? 24 : 32, color: colors.text, display: 'flex', flexDirection: 'column'
              }}>
                <div style={{ marginBottom: mobile ? 16 : 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ fontSize: mobile ? 24 : 26, fontFamily: 'Georgia, serif', color: colors.accent, letterSpacing: 2 }}>LN</div>
                    <div style={{ fontSize: 8, letterSpacing: 2, color: colors.accent }}>★★★★★</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: mobile ? 10 : 10, color: '#9ca3af', marginBottom: 8 }}>
                    <span>long@longnguyenofficial.com</span>
                    <a href="https://www.linkedin.com/in/long-nguyen-a3b6326a" target="_blank" style={{ color: colors.accent, textDecoration: 'none' }}>LinkedIn →</a>
                  </div>
                </div>

                {/* Mobile: Just show button to open overlay */}
                {mobile ? (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                    <div style={{ fontSize: 14, color: colors.textMuted, marginBottom: 20, lineHeight: 1.6 }}>
                      Let's discuss your project
                    </div>
                    <button 
                      onClick={() => setShowContactForm(true)}
                      style={{ 
                        padding: '16px 32px', fontSize: 14, fontWeight: 700, 
                        background: colors.accent, color: colors.primary, 
                        border: 'none', borderRadius: 12, cursor: 'pointer',
                        width: '100%', maxWidth: 200
                      }}
                    >
                      Book a Call
                    </button>
                    <div style={{ fontSize: 11, color: colors.textMuted, marginTop: 16 }}>
                      Free consultation
                    </div>
                  </div>
                ) : (
                  /* Desktop: Show full form */
                  <form 
                    action={leadWebhookUrl} 
                    method="POST"
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <input type="hidden" name="source" value="longnguyenofficial.com" />
                    <input type="hidden" name="page" value="bc.post2site.com" />
                    <input type="hidden" name="intent" value="book_call" />
                    
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input name="name" placeholder="Name" required style={{ flex: 1, fontSize: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
                      <input name="phone" placeholder="Phone" style={{ flex: 1, fontSize: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
                    </div>
                    <input name="email" type="email" placeholder="Email" required style={{ fontSize: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
                    <input name="business" placeholder="Business Name" style={{ fontSize: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
                    <textarea name="message" placeholder="Tell me about your project..." rows={4} required style={{ flex: 1, fontSize: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none', resize: 'none', fontFamily: 'inherit' }} />
                    <button type="submit" style={{ padding: '12px', fontSize: 13, fontWeight: 700, background: colors.accent, color: colors.primary, border: 'none', borderRadius: 10, cursor: 'pointer' }}>Send Message</button>
                  </form>
                )}
              </div>

              {/* Removed 3D edges - they cause visual glitches at corners */}
            </div>
          </div>

          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(201,168,76,0.15)' }}>
            <div style={{ height: '100%', width: `${progress * 100}%`, background: `linear-gradient(90deg, ${colors.accent}, #e8d48b)` }} />
          </div>
        </div>
      </div>


      {/* Mobile contact form overlay */}
      {showContactForm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(13,13,18,0.98)',
          zIndex: 9998,
          display: 'flex',
          flexDirection: 'column',
          padding: '80px 24px 24px',
          overflow: 'auto'
        }}>
          <button 
            onClick={() => setShowContactForm(false)}
            style={{
              position: 'absolute', top: 20, right: 20,
              background: 'transparent', border: 'none', color: colors.textMuted,
              fontSize: 32, cursor: 'pointer', padding: 8, lineHeight: 1
            }}
          >&times;</button>
          
          <div style={{ fontSize: 28, fontFamily: 'Georgia, serif', color: colors.accent, marginBottom: 8 }}>LN</div>
          <div style={{ fontSize: 12, letterSpacing: 1, color: colors.accent, fontWeight: 600, marginBottom: 24 }}>BOOK A CALL</div>
          <p style={{ fontSize: 14, color: colors.textMuted, marginBottom: 24, lineHeight: 1.6 }}>Let's discuss how I can help grow your business.</p>
          
          <form action={leadWebhookUrl} method="POST" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input type="hidden" name="source" value="bc.post2site.com" />
            <input name="name" placeholder="Name" required style={{ fontSize: 16, padding: '16px 18px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
            <input name="phone" placeholder="Phone" style={{ fontSize: 16, padding: '16px 18px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
            <input name="email" type="email" placeholder="Email" required style={{ fontSize: 16, padding: '16px 18px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
            <input name="business" placeholder="Business Name" style={{ fontSize: 16, padding: '16px 18px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none' }} />
            <textarea name="message" placeholder="Tell me about your project..." rows={4} required style={{ fontSize: 16, padding: '16px 18px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.45)', background: 'rgba(255,255,255,0.09)', color: '#f8fafc', outline: 'none', resize: 'none', fontFamily: 'inherit' }} />
            <button type="submit" style={{ padding: '18px', fontSize: 16, fontWeight: 700, background: colors.accent, color: colors.primary, border: 'none', borderRadius: 12, cursor: 'pointer', marginTop: 8 }}>Send Message</button>
          </form>
        </div>
      )}

      <footer style={{ background: '#000', padding: '40px 5vw 30px', borderTop: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: 600, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ fontSize: 13, color: colors.textMuted }}>© 2026 Long Nguyen</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ fontFamily: 'monospace', fontSize: 11, color: colors.textMuted }}>Available for projects</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { -webkit-font-smoothing: antialiased; }
        a:hover { color: ${colors.accent} !important; }
        button:hover { transform: scale(1.02); opacity: 0.95; }
        input:focus, textarea:focus { border-color: ${colors.accent} !important; }
      `}</style>
    </div>
  )
}
