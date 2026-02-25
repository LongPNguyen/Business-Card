'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

type CardSceneProps = { progress: number }

function CardScene({ progress }: CardSceneProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const p = THREE.MathUtils.clamp(progress, 0, 1)
    const targetY = p * Math.PI
    const targetX = THREE.MathUtils.lerp(0.02, 0.18, p)
    const targetZ = THREE.MathUtils.lerp(2.3, 0.8, p)

    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetY, 4.2, delta)
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetX, 3.8, delta)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 4, delta)
    state.camera.lookAt(0, 0, 0)
  })

  const front = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.25, clearcoat: 0.55 }),
    []
  )
  const back = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#e5e7eb', roughness: 0.75, metalness: 0.04, clearcoat: 0.15 }),
    []
  )

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight intensity={1.2} position={[3, 3, 2]} />
      <pointLight intensity={0.35} position={[-3, -2, 2]} />

      <group ref={groupRef}>
        <mesh>
          <boxGeometry args={[3.15, 1.95, 0.05]} />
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

export default function HomePage() {
  const [progress, setProgress] = useState(0)
  const [supportsWebGL, setSupportsWebGL] = useState(true)

  useEffect(() => {
    const test = document.createElement('canvas')
    const gl = test.getContext('webgl') || test.getContext('experimental-webgl')
    setSupportsWebGL(Boolean(gl))

    const onScroll = () => {
      const max = Math.max(window.innerHeight * 1.15, 1)
      setProgress(Math.min(window.scrollY / max, 1))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="min-h-screen bg-[#04070d] text-slate-100">
      <section className="relative min-h-[165vh] border-b border-white/10">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.09),transparent_35%),radial-gradient(circle_at_80%_90%,rgba(255,255,255,0.06),transparent_35%)]" />

          {supportsWebGL ? (
            <Canvas camera={{ position: [0, 0, 2.3], fov: 34 }} dpr={[1, 1.4]}>
              <CardScene progress={progress} />
            </Canvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[320px] h-[200px] rounded-2xl border border-white/20 bg-gradient-to-br from-slate-900 to-slate-800 shadow-[0_30px_120px_rgba(0,0,0,0.55)]" />
            </div>
          )}

          <div className="absolute inset-0 flex items-center px-6 md:px-14">
            <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400 mb-5">Long Nguyen</p>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold leading-[1.04] max-w-4xl">
                  I build conversion-first digital systems that help local businesses close more clients.
                </h1>
                <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-2xl">
                  Clear positioning. Premium web presence. Direct response flow.
                </p>

                <div className="mt-10 flex items-center gap-6">
                  <a
                    href="#cta"
                    className="inline-flex items-center justify-center bg-white text-slate-900 px-7 py-3.5 rounded-md text-sm font-semibold tracking-wide hover:bg-slate-200 transition-colors"
                  >
                    Book Strategy Call
                  </a>
                  <a href="#offer" className="text-sm tracking-wide text-slate-300 hover:text-white transition-colors">
                    View Offer →
                  </a>
                </div>
              </div>

              <aside className="bg-white/[0.045] border border-white/15 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400 mb-4">Interactive Card Reveal</p>
                <h2 className="text-2xl md:text-3xl leading-tight font-medium mb-4">Scroll to flip and inspect how I help.</h2>
                <ul className="space-y-2.5 text-slate-300 text-[15px] leading-relaxed">
                  <li>Who I help: founders and growth-minded businesses</li>
                  <li>What I deliver: positioning, site, and conversion architecture</li>
                  <li>Why it works: every section drives a next step</li>
                </ul>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section id="offer" className="py-24 md:py-32 px-6 md:px-14 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400 mb-4">Offer</p>
          <h2 className="text-3xl md:text-5xl font-semibold mb-5 leading-tight max-w-4xl">
            One focused growth stack designed to turn attention into booked conversations.
          </h2>
          <p className="text-slate-300 text-lg max-w-3xl mb-12">
            No bloated portfolio. No visual noise. Just the essentials that move qualified visitors to action.
          </p>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                title: 'Positioning Precision',
                desc: 'Your message gets distilled into one sharp promise your best clients understand in seconds.',
              },
              {
                title: 'Premium Presence',
                desc: 'A clean, high-trust interface that reflects the quality of your service and makes buying easy.',
              },
              {
                title: 'Conversion Structure',
                desc: 'Intentional CTA hierarchy and page flow that guides visitors toward call booking or audit request.',
              },
            ].map((item) => (
              <article key={item.title} className="rounded-2xl border border-white/12 bg-white/[0.03] p-7">
                <h3 className="text-xl font-medium mb-3">{item.title}</h3>
                <p className="text-slate-300 leading-relaxed">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28 px-6 md:px-14 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400 mb-4">Proof</p>
          <h2 className="text-3xl md:text-5xl font-semibold mb-10">Social proof blocks ready for real wins.</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="rounded-2xl border border-dashed border-white/20 p-7 min-h-[170px] bg-white/[0.02]">
                <p className="text-slate-300">Case Study / Testimonial {item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cta" className="py-24 md:py-32 px-6 md:px-14">
        <div className="max-w-4xl mx-auto text-center rounded-3xl border border-white/15 bg-white/[0.045] p-10 md:p-14">
          <h2 className="text-3xl md:text-5xl font-semibold leading-tight mb-5">Ready to turn your website into a client acquisition asset?</h2>
          <p className="text-slate-300 text-lg mb-9">Choose your next step.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#"
              className="inline-flex items-center justify-center bg-white text-slate-900 px-7 py-3.5 rounded-md text-sm font-semibold tracking-wide hover:bg-slate-200 transition-colors"
            >
              Book Call
            </a>
            <a
              href="#"
              className="inline-flex items-center justify-center border border-white/35 px-7 py-3.5 rounded-md text-sm font-medium tracking-wide hover:border-white/75 transition-colors"
            >
              Get Free Audit
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
