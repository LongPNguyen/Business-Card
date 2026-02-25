'use client'

import { useEffect, useState } from 'react'

export default function HomePage() {
  const [p, setP] = useState(0)
  const [ready, setReady] = useState(false)
  const [mobile, setMobile] = useState(false)

  useEffect(() => {
    setReady(true)
    let snapTimeout: NodeJS.Timeout
    const sections = [0, 0.22, 0.46, 0.70, 0.93] // snap points: hook, intro, founder, services, contact
    
    const onResize = () => setMobile(window.innerWidth < 768)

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
    onResize()
    onScroll()
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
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
  let showMobileContactOverlay = false

  if (p < 0.08) {
    // Hook - intro text
    hookOpacity = 1
    cardOpacity = 0
    sectionTitle = ''
    contentKey = 'intro'
  }
  else if (p < 0.15) {
    // Card enters from hook
    const t = (p - 0.08) / 0.07
    hookOpacity = mix(1, 0, t)
    cardOpacity = mix(0, 1, t)
    rx = mix(45, 5, t)
    ry = mix(-60, 0, t)
    sc = mix(0.6, 1, t)
    sectionTitle = ''
    contentKey = 'intro'
  }
  else if (p < 0.30) {
    // Dwell on intro
    cardOpacity = 1
    rx = 5; ry = 0; sc = 1
    sectionTitle = 'THE CARD'
    contentKey = 'intro'
  }
  else if (p < 0.38) {
    // Transition to founder (gentle zoom)
    const t = (p - 0.30) / 0.08
    cardOpacity = 1
    rx = mix(5, 8, t)
    ry = mix(0, -15, t)
    sc = mix(1, 1.1, t)
    tx = mix(0, 30, t)
    ty = mix(0, 20, t)
    sectionTitle = ''
    contentKey = t > 0.5 ? 'founder' : 'intro'
  }
  else if (p < 0.55) {
    // Dwell on founder
    cardOpacity = 1
    rx = 8; ry = -15; sc = 1.1; tx = 20; ty = 12
    sectionTitle = 'CLIENT ACQUISITION'
    contentKey = 'founder'
  }
  else if (p < 0.62) {
    // Transition to services
    const t = (p - 0.55) / 0.07
    cardOpacity = 1
    rx = mix(8, 3, t)
    ry = mix(-15, 10, t)
    sc = mix(1.1, 1.0, t)
    tx = mix(30, -20, t)
    ty = mix(20, 10, t)
    sectionTitle = ''
    contentKey = t > 0.5 ? 'services' : 'founder'
  }
  else if (p < 0.78) {
    // Dwell on services
    cardOpacity = 1
    rx = 3; ry = 10; sc = 1.0; tx = -12; ty = 6
    sectionTitle = 'SERVICES'
    contentKey = 'services'
  }
  else if (p < 0.88) {
    // Flip to back
    const t = (p - 0.78) / 0.10
    cardOpacity = 1
    rx = mix(3, 180, t)
    ry = mix(10, 0, t)
    sc = mix(1.0, 0.96, t)
    tx = mix(-12, 0, t)
    ty = mix(6, mobile ? -8 : 0, t)
    sectionTitle = ''
    contentKey = 'services'
  }
  else {
    // Contact (back of card)
    cardOpacity = 1
    rx = 180; ry = 0; sc = 0.94; ty = mobile ? -6 : 0
    sectionTitle = 'CONTACT'
    contentKey = 'contact'
  }

  return (
    <div style={{ background: '#030712', minHeight: '500vh' }}>
      <div style={{
        position: 'sticky', top: 0, height: '100vh', width: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible'
      }}>
        {/* Hook */}
        {hookOpacity > 0 && (
          <div style={{
            position: 'absolute',
            opacity: hookOpacity,
            transition: 'opacity 0.3s',
            textAlign: 'center',
            padding: 20
          }}>
            <div style={{ fontSize: 11, letterSpacing: 4, color: '#c9a227', marginBottom: 12 }}>LONG NGUYEN</div>
            <div style={{ fontSize: 28, fontWeight: 500, color: '#f1f5f9', marginBottom: 10, fontFamily: 'Georgia, serif' }}>Client Acquisition Card</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>Scroll to explore</div>
          </div>
        )}

        {/* Section Title */}
        {sectionTitle && (
          <div style={{
            position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
            fontSize: mobile ? 15 : 22, letterSpacing: 1.6, color: '#e8d48b', fontWeight: 700,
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
            width: mobile ? 320 : 380, height: mobile ? 260 : 220,
            transformStyle: 'preserve-3d',
            transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
            transition: 'transform 0.2s ease-out'
          }}>
            {/* FRONT - Brushed Gold Metal */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 16,
              backfaceVisibility: 'hidden', transform: 'translateZ(5px)',
              background: 'linear-gradient(160deg, #e8d48b 0%, #c9a227 25%, #d4b84a 50%, #c9a227 75%, #a88a1c 100%)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.2)',
              overflow: 'hidden'
            }}>
              {/* Brushed metal texture */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'repeating-linear-gradient(90deg, transparent 0px, rgba(255,255,255,0.1) 1px, transparent 2px, transparent 4px)',
                opacity: 0.6
              }} />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, transparent 1px, transparent 3px)',
                opacity: 0.8
              }} />
              
              {/* Content container */}
              <div style={{ 
                position: 'relative', height: '100%', padding: 24,
                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                color: '#1a1409'
              }}>
                {/* Intro */}
                {contentKey === 'intro' && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      fontSize: 48, fontWeight: 300, fontFamily: 'Georgia, Times, serif', 
                      letterSpacing: 4, lineHeight: 1,
                      textShadow: '0 1px 0 rgba(255,255,255,0.3)'
                    }}>LN</div>
                    <div style={{ fontSize: 9, letterSpacing: 4, marginTop: 10, fontWeight: 500 }}>★ LONG NGUYEN ★</div>
                    <div style={{ width: 50, height: 1, background: 'rgba(0,0,0,0.25)', margin: '10px auto' }} />
                    <div style={{ fontSize: 8, letterSpacing: 3, opacity: 0.7, fontWeight: 500 }}>DIGITAL GROWTH</div>
                    <div style={{ fontSize: 8, letterSpacing: 1, marginTop: 4, opacity: 0.5 }}>• • • • •</div>
                  </div>
                )}

                {/* Founder */}
                {contentKey === 'founder' && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 9, letterSpacing: 4, opacity: 0.6, marginBottom: 6, fontWeight: 500 }}>CLIENT ACQUISITION</div>
                    <div style={{ fontSize: 22, fontFamily: 'Georgia, Times, serif', fontWeight: 400 }}>Long Nguyen</div>
                    <div style={{ width: 40, height: 1, background: 'rgba(0,0,0,0.2)', margin: '10px auto' }} />
                    <div style={{ fontSize: 9, letterSpacing: 1, opacity: 0.7, lineHeight: 1.7, maxWidth: 200 }}>
                      Websites that turn visitors<br/>into booked calls
                    </div>
                  </div>
                )}

                {/* Services */}
                {contentKey === 'services' && (
                  <div style={{ textAlign: 'center', width: '100%' }}>
                    <div style={{ fontSize: 8, letterSpacing: 4, opacity: 0.6, marginBottom: 14, fontWeight: 500 }}>SERVICES</div>
                    {['Web Design', 'AI Automation', 'Lead Generation'].map((s, i) => (
                      <div key={s} style={{
                        fontSize: 11, letterSpacing: 2, padding: '10px 0',
                        borderTop: i === 0 ? '1px solid rgba(0,0,0,0.12)' : 'none',
                        borderBottom: '1px solid rgba(0,0,0,0.12)',
                        fontWeight: 500
                      }}>{s.toUpperCase()}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BACK - Contact */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 16,
              backfaceVisibility: 'hidden', transform: 'rotateX(180deg) translateZ(5px)',
              background: 'linear-gradient(150deg, #161616 0%, #0d0d0d 100%)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
              overflow: 'hidden',
              color: '#f8fafc'
            }}>
              <div style={{
                height: '100%',
                padding: mobile ? '12px' : '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: mobile ? 8 : 10
              }}>
                <div>
                  <div style={{ fontSize: mobile ? 8 : 9, letterSpacing: 2, color: '#c9a227', fontWeight: 600 }}>BOOK A CALL</div>
                  <div style={{ fontSize: mobile ? 13 : 15, fontWeight: 600, marginTop: 4 }}>Get more leads from your website</div>
                  <div style={{ fontSize: mobile ? 9 : 10, color: '#a1a1aa', marginTop: 3 }}>I’ll send a focused plan in 24 hours.</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: mobile ? 6 : 7 }}>
                  <input placeholder="Name" style={{fontSize: mobile ? 9 : 10,padding: mobile ? '7px 9px' : '8px 10px',borderRadius:6,border:'1px solid rgba(201,162,39,0.35)',background:'rgba(255,255,255,0.06)',color:'#e2e8f0',outline:'none'}} />
                  <input placeholder="Email" style={{fontSize: mobile ? 9 : 10,padding: mobile ? '7px 9px' : '8px 10px',borderRadius:6,border:'1px solid rgba(201,162,39,0.35)',background:'rgba(255,255,255,0.06)',color:'#e2e8f0',outline:'none'}} />
                  {!mobile && <input placeholder="Business" style={{fontSize:10,padding:'8px 10px',borderRadius:6,border:'1px solid rgba(201,162,39,0.35)',background:'rgba(255,255,255,0.06)',color:'#e2e8f0',outline:'none'}} />}
                  <button style={{padding: mobile ? '7px 9px' : '8px 10px',fontSize: mobile ? 9 : 10,fontWeight:700,letterSpacing:0.5,background:'#c9a227',color:'#111',border:'none',borderRadius:6}}>Send</button>
                </div>

                <div style={{ fontSize: mobile ? 8 : 9, color: '#cbd5e1' }}>
                  long@longnguyenofficial.com
                </div>
              </div>
            </div>

            {/* Edges - gold/black gradient (desktop only) */}
            {!mobile && !showMobileContactOverlay && (
              <>
            <div style={{ position: 'absolute', left: -5, top: 0, width: 10, height: '100%', background: 'linear-gradient(180deg, #a88a1c 0%, #0d0d0d 100%)', transform: 'rotateY(-90deg)', transformOrigin: 'right' }} />
            <div style={{ position: 'absolute', right: -5, top: 0, width: 10, height: '100%', background: 'linear-gradient(180deg, #a88a1c 0%, #0d0d0d 100%)', transform: 'rotateY(90deg)', transformOrigin: 'left' }} />
            <div style={{ position: 'absolute', top: -5, left: 0, width: '100%', height: 10, background: '#a88a1c', transform: 'rotateX(90deg)', transformOrigin: 'bottom' }} />
            <div style={{ position: 'absolute', bottom: -5, left: 0, width: '100%', height: 10, background: '#0d0d0d', transform: 'rotateX(-90deg)', transformOrigin: 'top' }} />
              </>
            )}
          </div>
        </div>


        {showMobileContactOverlay && (
          <div style={{
            position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
            width: 320, maxWidth: '90vw', borderRadius: 16,
            background: 'linear-gradient(150deg, #161616 0%, #0d0d0d 100%)',
            border: '1px solid rgba(201,162,39,0.28)', boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
            padding: 14, zIndex: 30
          }}>
            <div style={{ fontSize: 10, letterSpacing: 1.4, color: '#c9a227', fontWeight: 700 }}>BOOK A CALL</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4, color: '#f8fafc' }}>Get more leads from your website</div>
            <div style={{ fontSize: 10, color: '#a1a1aa', marginTop: 4 }}>Reply in 24 hours with your growth plan.</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
              <input placeholder="Name" style={{fontSize:10,padding:'9px 10px',borderRadius:6,border:'1px solid rgba(201,162,39,0.35)',background:'rgba(255,255,255,0.06)',color:'#e2e8f0',outline:'none'}} />
              <input placeholder="Email" style={{fontSize:10,padding:'9px 10px',borderRadius:6,border:'1px solid rgba(201,162,39,0.35)',background:'rgba(255,255,255,0.06)',color:'#e2e8f0',outline:'none'}} />
              <button style={{padding:'9px 10px',fontSize:10,fontWeight:700,letterSpacing:0.5,background:'#c9a227',color:'#111',border:'none',borderRadius:6}}>Send</button>
            </div>
            <div style={{ fontSize: 9, color: '#cbd5e1', marginTop: 8 }}>long@longnguyenofficial.com</div>
          </div>
        )}

        {/* Progress */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(201,162,39,0.15)' }}>
          <div style={{ height: '100%', width: `${p * 100}%`, background: 'linear-gradient(90deg, #c9a227, #e8d48b)' }} />
        </div>
      </div>
    </div>
  )
}
