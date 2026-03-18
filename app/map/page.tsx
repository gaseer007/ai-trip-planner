'use client'

import dynamic from 'next/dynamic'
import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'

const MapView = dynamic(() => import('@/components/map/MapView'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      <p className="text-slate-400 font-display text-xl">Initializing Cartography...</p>
    </div>
  )
})

export default function MapPage() {
  return (
    <div className="w-full h-screen flex flex-col">
      <Suspense fallback={null}>
        <MapView />
      </Suspense>
    </div>
  )
}
