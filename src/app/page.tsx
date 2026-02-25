'use client'

import { useEffect, useState } from 'react'

// Palette
const colors = {
  primary: '#0D0D12',
  accent: '#C9A84C',
  text: '#F8F6F3',
  textMuted: '#94a3b8',
  border: 'rgba(201,168,76,0.2)'
}

// Card color themes that shift as you scroll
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

export default function HomePage() {
  const [p, setP] = useState(0)
  const [ready, setReady] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setReady(true)
    const onResize = () => setMobile(window.innerWidth < 768)
    const onScroll = () => {
      const h = Math.max(1, document.body.scrollHeight - window.innerHeight)
      setP(window.scrollY / h)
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

  if (!ready) return <div style={{ minHeight: '100vh', background: colors.primary }} />

  const mix = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))

  // Card animation states
  let rx = 0, ry = 0, sc = 1, tx = 0, ty = 0
  let cardOpacity = 0, hookOpacity = 0
  let contentKey = 'intro'
  let sectionLabel = ''
  let cardWidth = mobile ? 260 : 440
  let cardHeight = mobile ? 420 : 260

  // Determine current theme based on content
  let currentTheme = cardThemes.intro

  if (p < 0.06) {
    hookOpacity = 1
    cardOpacity = 0
  } else if (p < 0.14) {
    const t = (p - 0.06) / 0.08
    hookOpacity = mix(1, 0, t)
    cardOpacity = mix(0, 1, t)
    rx = mix(50, 5, t)
    ry = mix(-45, 0, t)
    sc = mix(0.5, 1, t)
    currentTheme = cardThemes.intro
  } else if (p < 0.28) {
    cardOpacity = 1
    rx = 5; ry = 0; sc = 1
    sectionLabel = 'WHO I AM'
    contentKey = 'intro'
    currentTheme = cardThemes.intro
  } else if (p < 0.36) {
    const t = (p - 0.28) / 0.08
    cardOpacity = 1
    rx = mix(5, 12, t)
    ry = mix(0, -20, t)
    sc = mix(1, 1.1, t)
    contentKey = t > 0.5 ? 'founder' : 'intro'
    currentTheme = cardThemes.founder
  } else if (p < 0.50) {
    cardOpacity = 1
    rx = 12; ry = -20; sc = 1.1
    sectionLabel = 'WHAT I DO'
    contentKey = 'founder'
    currentTheme = cardThemes.founder
  } else if (p < 0.58) {
    const t = (p - 0.50) / 0.08
    cardOpacity = 1
    rx = mix(12, 8, t)
    ry = mix(-20, 15, t)
    sc = mix(1.1, 1.05, t)
    contentKey = t > 0.5 ? 'services' : 'founder'
    currentTheme = cardThemes.services
  } else if (p < 0.72) {
    cardOpacity = 1
    rx = 8; ry = 15; sc = 1.05
    sectionLabel = 'HOW I HELP'
    contentKey = 'services'
    currentTheme = cardThemes.services
  } else if (p < 0.82) {
    // Flip and zoom to full screen
    const t = (p - 0.72) / 0.10
    cardOpacity = 1
    rx = mix(8, 180, t)
    ry = mix(15, 0, t)
    sc = mix(1.02, mobile ? 1.05 : 2.0, t)
    ty = mix(0, mobile ? 0 : 40, t)
    contentKey = 'services'
    // Expand card size during zoom
    cardWidth = mix(mobile ? 260 : 440, mobile ? 280 : 520, t)
    cardHeight = mix(mobile ? 420 : 260, mobile ? 500 : 420, t)
  } else {
    // Contact - full screen card
    cardOpacity = 1
    rx = 180; ry = 0; sc = mobile ? 0.92 : 2.2
    ty = mobile ? 0 : 40
    sectionLabel = 'GET IN TOUCH'
    contentKey = 'contact'
    cardWidth = mobile ? 280 : 520
    cardHeight = mobile ? 500 : 420
  }

  return (
    <div style={{ background: colors.primary, color: colors.text, fontFamily: "'Inter', sans-serif" }}>
      {/* Noise Overlay */}
      <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999, opacity: 0.04 }}>
        <filter id="noise"><feTurbulence baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      {/* NAVBAR */}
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
          <div style={{ display: 'flex', gap: 20, fontSize: 13, color: colors.textMuted }}>
            <a href="https://www.linkedin.com/in/long-nguyen-a3b6326a" target="_blank" style={{ cursor: 'pointer', transition: 'color 0.2s' }}>LinkedIn</a>
          </div>
        )}
        <button onClick={() => document.documentElement.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })} style={{
          background: colors.accent, color: colors.primary, border: 'none',
          padding: '8px 16px', borderRadius: 25, fontSize: 12, fontWeight: 600,
          cursor: 'pointer', transition: 'transform 0.2s'
        }}>
          Book a Call
        </button>
      </nav>

      {/* MAIN CARD SCROLL EXPERIENCE */}
      <div style={{ minHeight: '600vh' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh', width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible'
        }}>
          {/* Hook Text - Service focused */}
          {hookOpacity > 0 && (
            <div style={{
              position: 'absolute', opacity: hookOpacity, transition: 'opacity 0.3s',
              textAlign: 'center', padding: 24, maxWidth: 600
            }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: colors.accent, marginBottom: 16 }}>KANSAS CITY • WEB DEVELOPER</div>
              <h1 style={{ fontSize: mobile ? 28 : 42, fontWeight: 600, lineHeight: 1.15, marginBottom: 16 }}>
                Websites that turn visitors into{' '}
                <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic', color: colors.accent }}>revenue.</span>
              </h1>
              <p style={{ fontSize: 15, color: colors.textMuted, marginBottom: 24, lineHeight: 1.6 }}>
                Full-stack development + AI automation for local businesses ready to scale.
              </p>
              <div style={{ fontSize: 13, color: colors.textMuted, opacity: 0.7 }}>↓ Scroll to learn more</div>
            </div>
          )}

          {/* Section Label */}
          {sectionLabel && cardOpacity > 0.5 && (
            <div style={{
              position: 'absolute', top: mobile ? 80 : 100, left: '50%', transform: 'translateX(-50%)',
              fontSize: 11, letterSpacing: 3, color: colors.accent, fontWeight: 500,
              opacity: 0.8, transition: 'opacity 0.3s'
            }}>{sectionLabel}</div>
          )}

          {/* THE CARD */}
          <div style={{ perspective: 1500, opacity: cardOpacity, transition: 'opacity 0.3s' }}>
            <div style={{
              width: cardWidth, height: cardHeight,
              transformStyle: 'preserve-3d',
              transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
              transition: 'transform 0.3s ease-out, width 0.3s ease-out, height 0.3s ease-out'
            }}>
              {/* FRONT - Color shifting */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 24,
                backfaceVisibility: 'hidden', transform: 'translateZ(5px)',
                background: currentTheme.front,
                boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.4)',
                overflow: 'hidden', transition: 'background 0.5s ease'
              }}>
                {/* Brushed texture */}
                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, transparent 0px, rgba(255,255,255,0.12) 1px, transparent 2px, transparent 4px)', opacity: 0.5 }} />
                
                <div style={{ position: 'relative', height: '100%', padding: mobile ? 20 : 28, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: currentTheme.textColor, transition: 'color 0.5s' }}>
                  {/* Intro */}
                  {contentKey === 'intro' && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: mobile ? 44 : 64, fontWeight: 300, fontFamily: 'Georgia, serif', letterSpacing: 4, textShadow: '0 1px 0 rgba(255,255,255,0.3)' }}>LN</div>
                      <div style={{ fontSize: mobile ? 9 : 11, letterSpacing: 4, marginTop: 12, fontWeight: 600 }}>LONG NGUYEN</div>
                      <div style={{ width: 50, height: 1, background: 'currentColor', opacity: 0.3, margin: '14px auto' }} />
                      <div style={{ fontSize: mobile ? 9 : 10, letterSpacing: 2, opacity: 0.7 }}>DIGITAL GROWTH PARTNER</div>
                    </div>
                  )}

                  {/* Founder / What I Do */}
                  {contentKey === 'founder' && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: mobile ? 8 : 9, letterSpacing: 4, opacity: 0.6, marginBottom: 10 }}>I BUILD</div>
                      <div style={{ fontSize: mobile ? 20 : 28, fontFamily: 'Georgia, serif', lineHeight: 1.3 }}>
                        Websites<br/>& Automations
                      </div>
                      <div style={{ width: 40, height: 1, background: 'currentColor', opacity: 0.25, margin: '14px auto' }} />
                      <div style={{ fontSize: mobile ? 9 : 11, letterSpacing: 1, opacity: 0.7, lineHeight: 1.6 }}>
                        That convert visitors<br/>into paying customers
                      </div>
                    </div>
                  )}

                  {/* Services */}
                  {contentKey === 'services' && (
                    <div style={{ textAlign: 'center', width: '100%' }}>
                      <div style={{ fontSize: mobile ? 7 : 8, letterSpacing: 4, opacity: 0.6, marginBottom: 16 }}>SERVICES</div>
                      {['Web Design', 'AI Automation', 'Lead Generation'].map((s, i) => (
                        <div key={s} style={{
                          fontSize: mobile ? 11 : 13, letterSpacing: 2, padding: '12px 0',
                          borderTop: i === 0 ? '1px solid rgba(0,0,0,0.12)' : 'none',
                          borderBottom: '1px solid rgba(0,0,0,0.12)',
                          fontWeight: 500
                        }}>{s.toUpperCase()}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BACK - Contact Form (full size) */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 24,
                backfaceVisibility: 'hidden', transform: 'rotateX(180deg) translateZ(5px)',
                background: 'linear-gradient(150deg, #1a1a1a 0%, #0d0d0d 100%)',
                boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
                padding: mobile ? 20 : 32, color: colors.text,
                display: 'flex', flexDirection: 'column'
              }}>
                {/* Header */}
                <div style={{ marginBottom: mobile ? 16 : 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontSize: mobile ? 22 : 28, fontFamily: 'Georgia, serif', color: colors.accent, letterSpacing: 2 }}>LN</div>
                    <div style={{ fontSize: 8, letterSpacing: 2, color: colors.accent }}>★★★★★</div>
                  </div>
                  <div style={{ fontSize: mobile ? 10 : 12, letterSpacing: 1, color: colors.accent, fontWeight: 600 }}>BOOK A CALL</div>
                  <div style={{ fontSize: mobile ? 9 : 10, color: colors.textMuted, marginTop: 4 }}>Let's discuss your project</div>
                </div>
                
                {/* Form */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: mobile ? 8 : 10 }}>
                  <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', gap: mobile ? 8 : 10 }}>
                    <input placeholder="Name" style={{
                      flex: 1, fontSize: mobile ? 11 : 12, padding: mobile ? '10px 12px' : '12px 14px', borderRadius: 10,
                      border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)',
                      color: colors.text, outline: 'none'
                    }} />
                    <input placeholder="Phone" type="tel" style={{
                      flex: 1, fontSize: mobile ? 11 : 12, padding: mobile ? '10px 12px' : '12px 14px', borderRadius: 10,
                      border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)',
                      color: colors.text, outline: 'none'
                    }} />
                  </div>
                  <input placeholder="Email" type="email" style={{
                    fontSize: mobile ? 11 : 12, padding: mobile ? '10px 12px' : '12px 14px', borderRadius: 10,
                    border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)',
                    color: colors.text, outline: 'none'
                  }} />
                  <input placeholder="Business Name" style={{
                    fontSize: mobile ? 11 : 12, padding: mobile ? '10px 12px' : '12px 14px', borderRadius: 10,
                    border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)',
                    color: colors.text, outline: 'none'
                  }} />
                  <textarea placeholder="Tell me about your project..." rows={mobile ? 3 : 4} style={{
                    flex: 1, fontSize: mobile ? 11 : 12, padding: mobile ? '10px 12px' : '12px 14px', borderRadius: 10,
                    border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)',
                    color: colors.text, outline: 'none', resize: 'none', fontFamily: 'inherit'
                  }} />
                  <button style={{
                    padding: mobile ? '12px' : '14px', fontSize: mobile ? 12 : 13, fontWeight: 700,
                    letterSpacing: 0.5, background: colors.accent, color: colors.primary,
                    border: 'none', borderRadius: 10, cursor: 'pointer'
                  }}>Send Message</button>
                </div>

                {/* Footer */}
                <div style={{ marginTop: mobile ? 8 : 16, fontSize: mobile ? 8 : 10, color: colors.textMuted, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>long@longnguyenofficial.com</span>
                  <a href="https://www.linkedin.com/in/long-nguyen-a3b6326a" target="_blank" style={{ color: colors.accent, textDecoration: 'none' }}>LinkedIn →</a>
                </div>
              </div>

              {/* Card Edges (front only, not during contact) */}
              {rx < 90 && !mobile && (
                <>
                  <div style={{ position: 'absolute', left: -4, top: 0, width: 8, height: '100%', background: `linear-gradient(180deg, ${currentTheme.accentText} 0%, #0d0d0d 100%)`, transform: 'rotateY(-90deg)', transformOrigin: 'right', borderRadius: '4px 0 0 4px', transition: 'background 0.5s' }} />
                  <div style={{ position: 'absolute', right: -4, top: 0, width: 8, height: '100%', background: `linear-gradient(180deg, ${currentTheme.accentText} 0%, #0d0d0d 100%)`, transform: 'rotateY(90deg)', transformOrigin: 'left', borderRadius: '0 4px 4px 0', transition: 'background 0.5s' }} />
                  <div style={{ position: 'absolute', top: -4, left: 0, width: '100%', height: 8, background: currentTheme.accentText, transform: 'rotateX(90deg)', transformOrigin: 'bottom', borderRadius: '4px 4px 0 0', transition: 'background 0.5s' }} />
                  <div style={{ position: 'absolute', bottom: -4, left: 0, width: '100%', height: 8, background: '#0d0d0d', transform: 'rotateX(-90deg)', transformOrigin: 'top', borderRadius: '0 0 4px 4px' }} />
                </>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(201,168,76,0.15)' }}>
            <div style={{ height: '100%', width: `${p * 100}%`, background: `linear-gradient(90deg, ${colors.accent}, #e8d48b)`, transition: 'width 0.1s' }} />
          </div>
        </div>
      </div>

      {/* SIMPLE FOOTER */}
      <footer style={{
        background: '#000', padding: '40px 5vw 30px', marginTop: -2,
        borderTop: `1px solid ${colors.border}`
      }}>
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
        a { transition: color 0.2s; }
        a:hover { color: ${colors.accent} !important; }
        button:hover { transform: scale(1.02); opacity: 0.95; }
        input:focus, textarea:focus { border-color: ${colors.accent} !important; }
      `}</style>
    </div>
  )
}
