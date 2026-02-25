'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

type Stage = 0 | 1 | 2 | 3 | 4

function CardScene({ progress, mobile }: { progress: number; mobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const p = THREE.MathUtils.clamp(progress, 0, 1)

    const ry = THREE.MathUtils.lerp(0, Math.PI * 1.08, p)
    const rx = THREE.MathUtils.lerp(0.02, 0.2, p)
    const rz = THREE.MathUtils.lerp(0, -0.09, Math.min(p * 1.2, 1))
    const camZ = THREE.MathUtils.lerp(2.6, 1.0, p)

    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, ry, 4, delta)
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, rx, 4, delta)
    groupRef.current.rotation.z = THREE.MathUtils.damp(groupRef.current.rotation.z, rz, 4, delta)

    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, camZ, 4, delta)
    state.camera.lookAt(0, 0, 0)
  })

  const width = mobile ? 2.1 : 3.2
  const height = mobile ? 3.2 : 2

  const front = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.32, metalness: 0.22, clearcoat: 0.55 }),
    []
  )
  const back = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#e2e8f0', roughness: 0.78, metalness: 0.04, clearcoat: 0.08 }),
    []
  )

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 2, 2]} intensity={1.15} />
      <pointLight position={[-2, -2, 2]} intensity={0.25} />
      <group ref={groupRef}>
        <mesh>
          <boxGeometry args={[width, height, 0.05]} />
          <meshStandardMaterial color="#111827" attach="material-0" />
          <meshStandardMaterial color="#111827" attach="material-1" />
          <meshStandardMaterial color="#111827" attach="material-2" />
          <meshStandardMaterial color="#111827" attach="material-3" />
          <primitive object={front} attach="material-4" />
          <primitive object={back} attach="material-5" />
        </mesh>
      </group>
    </>
  )
}

const STAGES = [
  {
    label: 'Hook',
    title: 'Websites that turn visitors into customers.',
    body: 'For local businesses ready to grow, not just look nice online.',
    bullets: ['Clear message in 5 seconds', 'Premium first impression'],
  },
  {
    label: 'Problem',
    title: 'Most sites leak leads.',
    body: 'Traffic lands, gets confused, and leaves without taking action.',
    bullets: ['Weak positioning', 'No CTA path'],
  },
  {
    label: 'Solution',
    title: 'I build conversion-first web systems.',
    body: 'Positioning, high-trust design, and page flow that drives inquiries.',
    bullets: ['Offer clarity', 'Action-focused structure'],
  },
  {
    label: 'Outcome',
    title: 'More qualified calls. Better close rates.',
    body: 'When the message and flow are right, your website starts selling.',
    bullets: ['Higher trust', 'More booked conversations'],
  },
  {
    label: 'Next Step',
    title: 'Let’s map your fastest growth upgrade.',
    body: 'Send your current site + offer. I’ll return a focused action plan.',
    bullets: ['Book call', 'Request free audit'],
  },
] as const

export default function HomePage() {
  const [progress, setProgress] = useState(0)
  const [supportsWebGL, setSupportsWebGL] = useState(true)
  const [mobile, setMobile] = useState(false)
  const [contentVisible, setContentVisible] = useState(true)

  useEffect(() => {
    const test = document.createElement('canvas')
    const gl = test.getContext('webgl') || test.getContext('experimental-webgl')
    setSupportsWebGL(Boolean(gl))

    const onResize = () => setMobile(window.innerWidth < 768)
    const onScroll = () => {
      const max = Math.max(window.innerHeight * 3.3, 1)
      setProgress(Math.min(window.scrollY / max, 1))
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

  const stage = Math.min(4, Math.floor(progress * 5)) as Stage

  useEffect(() => {
    setContentVisible(false)
    const t = setTimeout(() => setContentVisible(true), 90)
    return () => clearTimeout(t)
  }, [stage])

  const current = STAGES[stage]

  return (
    <main className="min-h-screen bg-[#030712] text-slate-100 overflow-x-hidden">
      <section className="relative h-[430vh]">
        <div className="sticky top-0 h-screen border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.08),transparent_35%),radial-gradient(circle_at_80%_85%,rgba(255,255,255,0.06),transparent_35%)]" />

          <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
            <div className="w-full max-w-5xl px-5">
              <div className="mx-auto w-[290px] h-[440px] md:w-[560px] md:h-[340px] rounded-2xl border border-white/20 bg-white/[0.06] backdrop-blur-sm shadow-[0_30px_120px_rgba(0,0,0,0.55)]">
                <div
                  className="h-full p-5 md:p-7 flex flex-col justify-between transition-all duration-500"
                  style={{ opacity: contentVisible ? 1 : 0.2, transform: contentVisible ? 'translateY(0px)' : 'translateY(8px)' }}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] uppercase tracking-[0.25em] text-slate-300">Long Nguyen</div>
                    <div className="text-[11px] text-slate-300">{current.label}</div>
                  </div>

                  <div>
                    <h1 className="text-3xl md:text-[44px] font-semibold leading-[1.05]">{current.title}</h1>
                    <p className="mt-3 text-base md:text-xl text-slate-200">{current.body}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {current.bullets.map((b) => (
                        <span key={b} className="text-xs md:text-sm px-2.5 py-1 rounded-full border border-white/30 text-slate-200">
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-300">bc.post2site.com</span>
                    <span className="w-9 h-9 rounded-full border border-white/35 grid place-items-center text-xs text-white">LN</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2">
                {STAGES.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i <= stage ? 'w-8 bg-white' : 'w-4 bg-white/30'}`} />
                ))}
              </div>

              <div className="mt-6 md:mt-8 flex items-center justify-center gap-4 pointer-events-auto">
                <a href="#contact" className="bg-white text-slate-900 px-6 py-3 rounded-md text-sm font-semibold hover:bg-slate-200 transition-colors">
                  Book a Call
                </a>
                <a href="#contact" className="text-slate-300 text-sm hover:text-white transition-colors">
                  Get Audit →
                </a>
              </div>
            </div>
          </div>

          {supportsWebGL ? (
            <Canvas camera={{ position: [0, 0, 2.6], fov: 34 }} dpr={[1, 1.5]}>
              <CardScene progress={progress} mobile={mobile} />
            </Canvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[220px] h-[340px] md:w-[360px] md:h-[230px] rounded-2xl border border-white/20 bg-gradient-to-br from-slate-900 to-slate-800" />
            </div>
          )}
        </div>
      </section>

      <section id="contact" className="px-5 py-20 md:py-28">
        <div className="max-w-3xl mx-auto rounded-2xl border border-white/15 bg-white/[0.04] p-6 md:p-10">
          <h2 className="text-3xl md:text-4xl font-semibold mb-3">Let’s turn your website into a lead engine.</h2>
          <p className="text-slate-300 mb-8">Share your business + offer. I’ll send a focused conversion plan.</p>

          <form className="space-y-4">
            <input className="w-full bg-[#070f1f] border border-white/15 rounded-md px-4 py-3 outline-none focus:border-white/40" placeholder="Name" />
            <input className="w-full bg-[#070f1f] border border-white/15 rounded-md px-4 py-3 outline-none focus:border-white/40" placeholder="Email" />
            <textarea className="w-full min-h-28 bg-[#070f1f] border border-white/15 rounded-md px-4 py-3 outline-none focus:border-white/40" placeholder="Business type + current website + goal" />
            <button type="button" className="bg-white text-slate-900 px-6 py-3 rounded-md text-sm font-semibold hover:bg-slate-200 transition-colors">
              Send Inquiry
            </button>
          </form>

          <div className="mt-7 text-sm text-slate-300">Contact: long@longnguyenofficial.com · Kansas City, MO</div>
        </div>
      </section>
    </main>
  )
}
