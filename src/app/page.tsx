'use client'

import dynamic from 'next/dynamic'

// Dynamically import the main component with SSR disabled to prevent hydration errors
const BusinessCard = dynamic(() => import('@/components/BusinessCard'), { 
  ssr: false,
  loading: () => <div style={{ minHeight: '100vh', background: '#0D0D12' }} />
})

export default function HomePage() {
  return <BusinessCard />
}
