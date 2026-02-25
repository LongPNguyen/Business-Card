'use client'

import { useEffect, useState } from 'react'

export default function HomePage() {
  const [scroll, setScroll] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      if (docHeight > 0) {
        setScroll(Math.min(window.scrollY / docHeight, 1))
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!mounted) {
    return <div className="min-h-screen bg-[#030712]" />
  }

  const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))

  const s = scroll
  
  // More stages with different transforms
  let rotateX = 0, rotateY = 0, rotateZ = 0, scale = 1, translateY = 0, translateX = 0

  // Stage 0-10%: Start close/full-size, settle into center
  if (s < 0.1) {
    const t = s / 0.1
    rotateX = lerp(18, 8, t)
    rotateY = lerp(-10, 0, t)
    scale = lerp(1.22, 1.12, t)
    translateY = lerp(-30, 0, t)
  }
  // Stage 10-20%: Normalize front view
  else if (s < 0.2) {
    const t = (s - 0.1) / 0.1
    rotateX = lerp(8, 4, t)
    scale = lerp(1.12, 1.0, t)
  }
  // Stage 20-30%: Tilt right, slight zoom-out to detail
  else if (s < 0.3) {
    const t = (s - 0.2) / 0.1
    rotateX = lerp(4, 12, t)
    rotateY = lerp(0, -20, t)
    scale = lerp(1.0, 0.92, t)
    translateX = lerp(0, 28, t)
    translateY = lerp(0, -16, t)
  }
  // Stage 30-40%: Tilt left, continue subtle zoom-out
  else if (s < 0.4) {
    const t = (s - 0.3) / 0.1
    rotateX = lerp(12, 9, t)
    rotateY = lerp(-20, 24, t)
    scale = lerp(0.92, 0.86, t)
    translateX = lerp(28, -32, t)
    translateY = lerp(-16, 12, t)
  }
  // Stage 40-50%: Center and reset for flip
  else if (s < 0.5) {
    const t = (s - 0.4) / 0.1
    rotateX = lerp(9, 5, t)
    rotateY = lerp(24, 0, t)
    scale = lerp(0.86, 0.95, t)
    translateX = lerp(-32, 0, t)
    translateY = lerp(12, 0, t)
  }
  // Stage 50-60%: Start flip while pulling back
  else if (s < 0.6) {
    const t = (s - 0.5) / 0.1
    rotateX = lerp(5, 90, t)
    rotateY = lerp(0, 10, t)
    scale = lerp(0.95, 0.88, t)
  }
  // Stage 60-70%: Complete flip and keep zoom-out trend
  else if (s < 0.7) {
    const t = (s - 0.6) / 0.1
    rotateX = lerp(90, 180, t)
    rotateY = lerp(10, 0, t)
    scale = lerp(0.88, 0.84, t)
  }
  // Stage 70-80%: Back details, subtle pan
  else if (s < 0.8) {
    const t = (s - 0.7) / 0.1
    rotateX = lerp(180, 190, t)
    rotateY = lerp(0, -16, t)
    scale = lerp(0.84, 0.8, t)
    translateX = lerp(0, 24, t)
    translateY = lerp(0, -16, t)
  }
  // Stage 80-90%: Pan to contact area
  else if (s < 0.9) {
    const t = (s - 0.8) / 0.1
    rotateX = lerp(190, 185, t)
    rotateY = lerp(-16, 12, t)
    scale = lerp(0.8, 0.78, t)
    translateX = lerp(24, -20, t)
    translateY = lerp(-16, 24, t)
  }
  // Stage 90-100%: Final stable contact view
  else {
    const t = (s - 0.9) / 0.1
    rotateX = lerp(185, 180, t)
    rotateY = lerp(12, 0, t)
    scale = lerp(0.78, 0.82, t)
    translateX = lerp(-20, 0, t)
    translateY = lerp(24, 0, t)
  }

  // Section labels
  const getLabel = () => {
    if (s < 0.1) return 'Welcome'
    if (s < 0.2) return 'Meet Long Nguyen'
    if (s < 0.3) return 'Digital Growth Expert'
    if (s < 0.4) return 'Services'
    if (s < 0.5) return 'Websites That Convert'
    if (s < 0.7) return 'Flipping...'
    if (s < 0.8) return 'About Me'
    if (s < 0.9) return 'Get In Touch'
    return 'Let\'s Connect'
  }

  return (
    <div className="bg-[#030712] min-h-[800vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/30 via-transparent to-slate-900/30" />
        
        {/* Section Label */}
        <div className="absolute top-6 left-6 z-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-slate-600">{getLabel()}</p>
        </div>

        {/* 3D Card */}
        <div style={{ perspective: 1200 }}>
          <div
            style={{
              width: 340,
              height: 200,
              position: 'relative',
              transformStyle: 'preserve-3d',
              transform: `translateX(${translateX}px) translateY(${translateY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
              transition: 'transform 0.12s ease-out',
            }}
          >
            {/* Front */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 16,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                transform: 'translateZ(5px)',
                background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                boxShadow: '0 40px 80px -20px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.1)',
                color: 'white',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 9, letterSpacing: 3, color: '#64748b', marginBottom: 4 }}>LONG NGUYEN</p>
                  <p style={{ fontSize: 20, fontWeight: 600 }}>Digital Growth</p>
                  <p style={{ fontSize: 12, color: '#94a3b8' }}>Strategy & Web Design</p>
                </div>
                <div style={{
                  width: 44, height: 44, borderRadius: 22,
                  background: 'linear-gradient(135deg, #475569, #1e293b)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1px solid rgba(255,255,255,0.15)',
                  fontSize: 13, fontWeight: 700, color: '#e2e8f0'
                }}>LN</div>
              </div>

              <div>
                <p style={{ fontSize: 8, letterSpacing: 3, color: '#64748b', marginBottom: 6 }}>WHAT I DO</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Premium Sites', 'Brand Strategy', 'Conversion Design'].map(svc => (
                    <span key={svc} style={{
                      padding: '5px 10px', fontSize: 10,
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 6
                    }}>{svc}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 500 }}>Websites that convert.</p>
                  <p style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>bc.post2site.com</p>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1,2,3].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: '#334155' }} />)}
                </div>
              </div>
            </div>

            {/* Back */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 16,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                transform: 'rotateX(180deg) translateZ(5px)',
                background: 'linear-gradient(145deg, #f8fafc, #e2e8f0)',
                boxShadow: '0 40px 80px -20px rgba(0,0,0,0.6)',
                color: '#0f172a',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 28,
                  background: 'linear-gradient(135deg, #94a3b8, #64748b)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 700, color: '#f1f5f9',
                  border: '3px solid white', boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                }}>LN</div>
                <div>
                  <p style={{ fontSize: 16, fontWeight: 600 }}>Long Nguyen</p>
                  <p style={{ fontSize: 11, color: '#64748b' }}>Founder @ Post2Site</p>
                </div>
              </div>

              <div>
                <p style={{ fontSize: 8, letterSpacing: 3, color: '#94a3b8', marginBottom: 8 }}>LET'S WORK TOGETHER</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input 
                    type="email" 
                    placeholder="your@email.com"
                    style={{
                      flex: 1, padding: '10px 12px', fontSize: 12, borderRadius: 8,
                      border: '1px solid #cbd5e1', outline: 'none', background: 'white'
                    }}
                  />
                  <button style={{
                    padding: '10px 18px', fontSize: 12, fontWeight: 600,
                    background: '#0f172a', color: 'white', borderRadius: 8, border: 'none',
                    cursor: 'pointer'
                  }}>Go</button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[
                    { label: 'X', href: '#' },
                    { label: 'in', href: '#' },
                    { label: 'ig', href: '#' }
                  ].map(social => (
                    <a key={social.label} href={social.href} style={{
                      width: 28, height: 28, borderRadius: 14,
                      background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, fontWeight: 700, color: '#475569', textDecoration: 'none'
                    }}>{social.label}</a>
                  ))}
                </div>
                <p style={{ fontSize: 9, color: '#94a3b8' }}>Kansas City, MO</p>
              </div>
            </div>

            {/* Card Edges */}
            {[
              { pos: 'left', style: { top: 0, left: -5, width: 10, height: '100%', transform: 'rotateY(-90deg)', transformOrigin: 'right center' }},
              { pos: 'right', style: { top: 0, right: -5, width: 10, height: '100%', transform: 'rotateY(90deg)', transformOrigin: 'left center' }},
              { pos: 'top', style: { top: -5, left: 0, width: '100%', height: 10, transform: 'rotateX(90deg)', transformOrigin: 'center bottom' }},
              { pos: 'bottom', style: { bottom: -5, left: 0, width: '100%', height: 10, transform: 'rotateX(-90deg)', transformOrigin: 'center top' }},
            ].map(edge => (
              <div key={edge.pos} style={{
                position: 'absolute',
                background: 'linear-gradient(180deg, #0f0f1a, #1a1a2e)',
                ...edge.style
              }} />
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        {scroll < 0.05 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-slate-600 text-xs animate-bounce">
            Scroll to explore ↓
          </div>
        )}

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900">
          <div className="h-full bg-slate-600 transition-all" style={{ width: `${scroll * 100}%` }} />
        </div>
      </div>
    </div>
  )
}
