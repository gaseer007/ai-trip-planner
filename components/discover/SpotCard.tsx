'use client'

import { DiscoverySpot } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, Heart, Clock, DollarSign } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'

import { useRouter } from 'next/navigation'

interface SpotCardProps {
  spot: DiscoverySpot
}

const categoryColors = {
  food: 'bg-amber-500 text-slate-950',
  event: 'bg-emerald-500 text-slate-950',
  attraction: 'bg-blue-500 text-slate-950',
  hidden_gem: 'bg-purple-500 text-slate-950'
}

export default function SpotCard({ spot }: SpotCardProps) {
  const router = useRouter()
  const imageUrl = `https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80&q=${spot.tags[0]}`
  // Using a more reliable Unsplash URL pattern as Source API is sometimes deprecated
  const decorativeImageUrl = `https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80&q=${spot.tags[0]}`
  
  const handleViewOnMap = () => {
    const params = new URLSearchParams({
      lat: spot.lat.toString(),
      lng: spot.lng.toString(),
      name: spot.name
    })
    router.push(`/map?${params.toString()}`)
  }
  
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group"
    >
      <Card className="relative overflow-hidden bg-slate-900 border-white/5 shadow-xl h-full flex flex-col">
        {/* Card Header with Image */}
        <div className="relative h-48 w-full overflow-hidden">
          <img 
            src={decorativeImageUrl} 
            alt={spot.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          
          <Badge className={`absolute top-4 left-4 ${categoryColors[spot.category]} font-bold uppercase text-[10px]`}>
            {spot.category.replace('_', ' ')}
          </Badge>

          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 right-4 rounded-full bg-slate-950/20 backdrop-blur-md text-white hover:text-rose-500"
          >
            <Heart className="w-5 h-5 fill-current opacity-50 group-hover:opacity-100" />
          </Button>

          <div className="absolute bottom-4 left-4 flex items-center gap-1 text-white">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span className="text-sm font-bold tracking-tighter">{spot.rating}</span>
          </div>
        </div>

        {/* Card Content */}
        <CardContent className="p-5 flex-1 flex flex-col">
          <h3 className="text-xl font-display font-bold text-white mb-2 line-clamp-1">{spot.name}</h3>
          <p className="text-sm text-slate-400 font-body leading-relaxed line-clamp-2 mb-4">
            {spot.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {spot.tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-[10px] text-slate-500 px-2 py-0.5 rounded-full border border-white/5 bg-white/5">
                #{tag}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              {spot.bestTime}
            </div>
            <div className="flex items-center gap-1.5 font-mono text-emerald-400 font-bold">
              <DollarSign className="w-3.5 h-3.5" />
              {spot.estimatedCost}
            </div>
          </div>
        </CardContent>

        <div className="p-4 bg-slate-800/20 border-t border-white/5">
          <Button 
            variant="outline" 
            className="w-full border-white/10 text-white hover:bg-amber-500 hover:text-slate-950 font-bold text-xs uppercase transition-all"
            onClick={handleViewOnMap}
          >
            View on Map
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}
