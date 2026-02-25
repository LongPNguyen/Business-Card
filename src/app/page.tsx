'use client'

import { useEffect, useMemo, useState } from 'react'

type StoryStage = {
  label: string
  title: string
  body: string
  chips: string[]
}

const STAGES: StoryStage[] = [
  {
    label: 'Hook',
    title: 'Websites that turn visitors into customers.',
    body: 'For local businesses that want growth, not just a pretty homepage.',
    chips: ['Clear message', 'Premium trust', 'Action-driven'],
  },
  {
    label: 'Problem',
    title: 'Most business sites leak leads.',
    body: 'People visit, get confused, and leave before taking the next step.',
    chips: ['Weak offer', 'No CTA flow', 'Low trust'],
  },
  {
    label: 'Solution',
    title: 'I build conversion-first web systems.',
    body: 'Positioning, design, and funnel structure that guide visitors into conversations.',
    chips: ['Offer clarity', 'Conversion pages', 'Lead capture'],
  },
  {
    label: 'Outcome',
    title: 'More qualified calls and better close rates.',
    body: 'When your message and flow are right, your site starts selling for you.',
    chips: ['Higher trust', 'Better leads', 'More bookings'],
  },
  {
    label: 'Next Step',
    title: 'Let’s map your fastest growth upgrade.',
    body: 'Send your current site and offer. I’ll send a focused conversion plan.',
    chips: ['Book call', 'Get audit', 'Start now'],
  },
]

export default function HomePage() {
  const [scroll, setScroll] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    setMounted(true)

    const handleResize = () => setMobile(window.innerWidth < 768)
    const handleScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      setScroll(Math.min(window.scrollY / max, 1))
    }

    handleResize()
    handleScroll()
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const stage = Math.min(4, Math.floor(scroll * 5))
  const current = STAGES[stage]

  useEffect(() => {
    setFade(false)
    const t = setTimeout(() => setFade(true), 80)
    return () => clearTimeout(t)
  }, [stage])

  const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))
  const s = scroll

  // Start close/full-size, then zoom out while rotating/flipping through story
  const rotateX = lerp(12, 182, s)
  const rotateY = lerp(-8, 4, s)
  const rotateZ = lerp(0, -5, Math.min(s * 1.2, 1))
  const scale = lerp(1.22, 0.82, s)

  const panX = s < 0.55 ? lerp(0, 0, s / 0.55) : lerp(0, mobile ? -10 : -20, (s - 0.55) / 0.45)
  const panY = s < 0.6 ? lerp(0, 0, s / 0.6) : lerp(0, mobile ? 12 : 18, (s - 0.6) / 0.4)

  const cardW = mobile ? 300 : 560
  const cardH = mobile ? 460 : 340

  const frontOpacity = s < 0.56 ? 1 : Math.max(0, 1 - (s - 0.56) * 10)
  const backOpacity = s > 0.44 ? Math.min(1, (s - 0.44) * 10) : 0

  const progressDots = useMemo(
    () => STAGES.map((_, i) => i <= stage),
    [stage]
  )

  if (!mounted) return <div className="min-h-screen bg-[#030712]" />

  return (
    <main className="bg-[#030712] min-h-[540vh] text-white">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.08),transparent_35%),radial-gradient(circle_at_80%_85%,rgba(255,255,255,0.06),transparent_35%)]" />

        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-slate-300">{current.label}</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            {progressDots.map((on, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${on ? 'w-8 bg-white' : 'w-4 bg-white/30'}`} />
            ))}
          </div>
        </div>

        <div style={{ perspective: 1400 }} className="z-10">
          <div
            style={{
              width: cardW,
              height: cardH,
              position: 'relative',
              transformStyle: 'preserve-3d',
              transform: `translateX(${panX}px) translateY(${panY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
              transition: 'transform 140ms ease-out',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 18,
                padding: mobile ? 20 : 26,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                transform: 'translateZ(5px)',
                background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                boxShadow: '0 40px 90px -25px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.12)',
                opacity: frontOpacity,
              }}
            >
              <div className={`transition-all duration-500 ${fade ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-1'}`}>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] tracking-[0.28em] text-slate-300 uppercase">Long Nguyen</p>
                  <span className="w-8 h-8 rounded-full border border-white/35 grid place-items-center text-[11px]">LN</span>
                </div>

                <h1 className="mt-6 text-3xl md:text-5xl font-semibold leading-[1.05]">{current.title}</h1>
                <p className="mt-3 text-slate-200 text-base md:text-lg">{current.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {current.chips.map((chip) => (
                    <span key={chip} className="text-xs px-2.5 py-1 rounded-full border border-white/30 text-slate-200">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-300">bc.post2site.com</span>
                <span className="text-[11px] text-slate-300">Kansas City</span>
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 18,
                padding: mobile ? 20 : 26,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                transform: 'rotateX(180deg) translateZ(5px)',
                background: 'linear-gradient(145deg, #f8fafc, #e2e8f0)',
                boxShadow: '0 40px 90px -25px rgba(0,0,0,0.65)',
                color: '#0f172a',
                opacity: backOpacity,
              }}
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-slate-500">Contact</p>
                <h2 className="mt-4 text-2xl md:text-3xl font-semibold">Book a strategy call</h2>
                <p className="mt-2 text-slate-600">Tell me your offer and current website. I’ll map what to fix first.</p>
              </div>

              <div className="space-y-3">
                <input className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" placeholder="Name" />
                <input className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" placeholder="Email" />
                <button className="w-full rounded-md bg-slate-900 text-white py-2.5 text-sm font-semibold">Send Inquiry</button>
              </div>

              <div className="text-xs text-slate-500">long@longnguyenofficial.com</div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-9 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
          <a href="#" className="bg-white text-slate-900 px-5 py-2.5 rounded-md text-sm font-semibold">Book a Call</a>
          <a href="#" className="text-slate-200 text-sm">Get Audit →</a>
        </div>
      </div>
    </main>
  )
}
