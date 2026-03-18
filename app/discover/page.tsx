'use client'

import { useEffect, useState } from 'react'
import { getCurrentPosition } from '@/lib/location'
import { reverseGeocode, geocode } from '@/lib/nominatim'
import { DiscoverySpot } from '@/types'
import { storage } from '@/lib/storage'
import SpotCard from '@/components/discover/SpotCard'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, MapPin, Compass, Sparkles, Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

export default function DiscoverPage() {
  const [spots, setSpots] = useState<DiscoverySpot[]>([])
  const [loading, setLoading] = useState(true)
  const [locationName, setLocationName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [locationError, setLocationError] = useState(false)

  const fetchSpots = async (lat: number, lng: number, name: string) => {
    setLoading(true)
    const cacheKey = `discover_${name}`
    const cached = storage.get<{ spots: DiscoverySpot[], timestamp: number }>(cacheKey)

    if (cached && (Date.now() - cached.timestamp) < 30 * 60 * 1000) {
      setSpots(cached.spots)
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng, locationName: name }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      
      setSpots(data)
      storage.set(cacheKey, { spots: data, timestamp: Date.now() })
    } catch (error: any) {
      console.error(error)
      toast.error('Failed to discover local spots')
    } finally {
      setLoading(false)
    }
  }

  const handleInit = async () => {
    setLoading(true)
    setLocationError(false)
    try {
      const pos = await getCurrentPosition()
      const name = await reverseGeocode(pos.lat, pos.lng)
      setLocationName(name)
      await fetchSpots(pos.lat, pos.lng, name)
    } catch (error) {
      console.error('Location error:', error)
      setLocationError(true)
      toast.error('Location access required for discovery')
      setLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    
    setLoading(true)
    try {
      const result = await geocode(searchQuery)
      if (result) {
        setLocationError(false)
        setLocationName(result.displayName)
        await fetchSpots(result.lat, result.lng, result.displayName)
      } else {
        toast.error('Location not found')
        setLoading(false)
      }
    } catch (err) {
      toast.error('Search failed')
      setLoading(false)
    }
  }

  useEffect(() => {
    handleInit()
  }, [])

  const filteredSpots = activeCategory === 'all' 
    ? spots 
    : spots.filter(s => s.category === activeCategory)

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header Section */}
      <section className="pt-16 pb-12 px-4 border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px]" />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-amber-500/20 mb-6"
          >
            <Sparkles className="w-3 h-3" />
            Curated Local Insights
          </motion.div>

          <h1 className="text-6xl font-display font-bold text-white mb-6 tracking-tight leading-none">
            Discover <span className="text-amber-500 italic">{locationName ? locationName.split(',')[0] : 'the World'}</span>
          </h1>

          <div className="flex flex-col md:flex-row items-center gap-4 max-w-2xl">
            <form onSubmit={handleSearch} className="relative flex-1 w-full">
              <Input 
                placeholder="Search a destination..." 
                className="bg-slate-900/50 backdrop-blur-md border-white/10 pr-12 text-white placeholder:text-slate-500 rounded-full h-14 text-lg pl-6 shadow-2xl focus-visible:ring-amber-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button size="icon" className="absolute right-2 top-2 rounded-full h-10 w-10 bg-amber-500 hover:bg-amber-600 text-slate-950">
                <Search className="w-5 h-5" />
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="max-w-6xl mx-auto px-4 mt-12 sticky top-4 z-20">
        <Tabs defaultValue="all" onValueChange={setActiveCategory} className="w-full">
          <TabsList className="bg-slate-900/80 backdrop-blur-xl border border-white/10 p-1.5 h-auto rounded-full flex-wrap justify-start gap-1">
            <TabsTrigger value="all" className="rounded-full px-6 py-2.5 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-950 font-bold uppercase text-[10px] tracking-widest">
              Explore All
            </TabsTrigger>
            <TabsTrigger value="food" className="rounded-full px-6 py-2.5 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-950 font-bold uppercase text-[10px] tracking-widest">
              🍜 Gastronomy
            </TabsTrigger>
            <TabsTrigger value="attraction" className="rounded-full px-6 py-2.5 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-950 font-bold uppercase text-[10px] tracking-widest">
              🗺 Landmarks
            </TabsTrigger>
            <TabsTrigger value="event" className="rounded-full px-6 py-2.5 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-950 font-bold uppercase text-[10px] tracking-widest">
              🎉 Experiences
            </TabsTrigger>
            <TabsTrigger value="hidden_gem" className="rounded-full px-6 py-2.5 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-950 font-bold uppercase text-[10px] tracking-widest">
              💎 Hidden Gems
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Grid Section */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-2xl bg-slate-900" />
                <Skeleton className="h-6 w-3/4 rounded bg-slate-900" />
                <Skeleton className="h-4 w-full rounded bg-slate-900" />
              </div>
            ))}
          </div>
        ) : locationError && spots.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto py-20 text-center"
          >
            <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto mb-6 flex items-center justify-center border border-white/5">
              <MapPin className="w-8 h-8 text-slate-500" />
            </div>
            <h2 className="text-2xl font-display text-white mb-4">Where are you?</h2>
            <p className="text-slate-400 mb-8">
              Enable location access to discover amazing spots around you, or use the search bar above to explore any destination.
            </p>
            <Button 
              onClick={handleInit}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-full px-8 h-12 transition-all hover:scale-105 active:scale-95"
            >
              Grant Location Access
            </Button>
          </motion.div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {filteredSpots.map((spot, i) => (
                <motion.div
                  key={spot.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <SpotCard spot={spot} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  )
}
