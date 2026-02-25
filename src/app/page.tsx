'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useEffect, useState } from 'react'
import * as THREE from 'three'

type CardSceneProps = {
  progress: number
}

function CardScene({ progress }: CardSceneProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const p = THREE.MathUtils.clamp(progress, 0, 1)
    const targetY = p * Math.PI
    const targetX = (0.1 + p * 0.15) * Math.PI
    const targetZ = -0.5 + p * 2.2

    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetY, 5, delta)
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetX, 4, delta)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 4, delta)
    state.camera.lookAt(0, 0, 0)
  })

  const frontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111827',
        metalness: 0.2,
        roughness: 0.45,
      }),
    []
  )

  const backMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        metalness: 0.05,
        roughness: 0.8,
      }),
    []
  )

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 3]} intensity={1.2} />
      <group ref={groupRef}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.2, 2, 0.06]} />
          <primitive object={frontMat} attach="material-4" />
          <primitive object={backMat} attach="material-5" />
          <meshStandardMaterial color="#0f172a" metalness={0.15} roughness={0.5} attach="material-0" />
          <meshStandardMaterial color="#0f172a" metalness={0.15} roughness={0.5} attach="material-1" />
          <meshStandardMaterial color="#0f172a" metalness={0.15} roughness={0.5} attach="material-2" />
          <meshStandardMaterial color="#0f172a" metalness={0.15} roughness={0.5} attach="material-3" />
        </mesh>
      </group>
    </>
  )
}

export default function HomePage() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(window.innerHeight * 1.2, 1)
      setProgress(Math.min(window.scrollY / max, 1))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="bg-slate-950 text-slate-100 min-h-screen">
      <section className="relative min-h-[170vh] border-b border-slate-800">
        <div className="sticky top-0 h-screen">
          <Canvas camera={{ position: [0, 0, 2.4], fov: 38 }} dpr={[1, 1.5]}>
            <CardScene progress={progress} />
          </Canvas>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
            <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8 items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400 mb-4">Long Nguyen</p>
                <h1 className="text-4xl md:text-6xl font-semibold leading-tight">
                  I help local businesses turn attention into booked calls and signed clients.
                </h1>
                <p className="mt-5 text-lg text-slate-300 max-w-xl">
                  Conversion-first websites, offer positioning, and growth systems built to sell.
                </p>
                <div className="mt-8 flex flex-wrap gap-3 pointer-events-auto">
                  <a
                    href="#cta"
                    className="bg-white text-slate-900 px-6 py-3 rounded-md font-medium hover:bg-slate-200 transition-colors"
                  >
                    Book a Strategy Call
                  </a>
                  <a
                    href="#offer"
                    className="border border-slate-500 px-6 py-3 rounded-md font-medium hover:border-slate-300 transition-colors"
                  >
                    See Offer
                  </a>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">Interactive Reveal</p>
                <h2 className="text-2xl font-semibold mb-3">
                  Scroll to flip and zoom into the business card.
                </h2>
                <ul className="space-y-2 text-slate-300">
                  <li>Who I help: founders and local service businesses</li>
                  <li>What I do: websites, funnel messaging, conversion flows</li>
                  <li>How I deliver: fast implementation with measurable outcomes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="offer" className="py-20 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-semibold mb-6">Offer & Value</h2>
          <p className="text-slate-300 text-lg max-w-3xl mb-10">
            You get a focused conversion stack: clear positioning, modern web presence, and a direct CTA system that moves visitors into booked conversations.
          </p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                title: 'Positioning Clarity',
                desc: 'Your business card and site lead with one message: who you help, what result you create, and why people should trust you now.',
              },
              {
                title: 'Conversion Flow',
                desc: 'Every section drives next-step action: call booking, audit request, or direct message. No dead-end portfolio pages.',
              },
              {
                title: 'Fast Iteration',
                desc: 'Tight feedback loops so your messaging and visuals keep improving based on real customer behavior.',
              },
            ].map((item) => (
              <article key={item.title} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-slate-300">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-semibold mb-6">Social Proof</h2>
          <p className="text-slate-300 mb-8">Placeholders ready for testimonials, logos, and case study snapshots.</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-900 border border-dashed border-slate-700 rounded-xl p-6 min-h-36">
                <p className="text-sm text-slate-400">Testimonial / Case Study {i}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cta" className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">Ready to turn your site into a sales asset?</h2>
          <p className="text-slate-300 mb-8">Pick your next step: quick audit or strategy call.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href="#" className="bg-white text-slate-900 px-6 py-3 rounded-md font-medium hover:bg-slate-200 transition-colors">
              Book Call
            </a>
            <a href="#" className="border border-slate-500 px-6 py-3 rounded-md font-medium hover:border-slate-300 transition-colors">
              Get Free Audit
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
