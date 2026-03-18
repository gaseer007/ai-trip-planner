'use client'

import { motion } from 'framer-motion'
import { DayActivity } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Utensils, Landmark, MapPin, Car, Bed, Info, DollarSign } from 'lucide-react'
import { useItineraryStore } from '@/hooks/useItinerary'
import { useState } from 'react'

interface ActivityCardProps {
  activity: DayActivity
  dayIndex: number
  activityIndex: number
}

const categoryIcons = {
  food: Utensils,
  attraction: Landmark,
  transport: Car,
  accommodation: Bed,
  other: Info
}

const categoryColors = {
  food: 'bg-amber-500/10 text-amber-500',
  attraction: 'bg-blue-500/10 text-blue-500',
  transport: 'bg-slate-500/10 text-slate-400',
  accommodation: 'bg-purple-500/10 text-purple-400',
  other: 'bg-emerald-500/10 text-emerald-400'
}

export default function ActivityCard({ activity, dayIndex, activityIndex }: ActivityCardProps) {
  const Icon = categoryIcons[activity.category] || Info
  const { updateActivityCost } = useItineraryStore()
  const [isEditing, setIsEditing] = useState(false)
  const [cost, setCost] = useState((activity.estimatedCost || 0).toString())

  const handleBlur = () => {
    setIsEditing(false)
    const numericCost = parseFloat(cost) || 0
    updateActivityCost(dayIndex, activityIndex, numericCost)
  }

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="group"
    >
      <Card className="bg-slate-800/30 border-white/5 p-4 flex gap-4 transition-all hover:bg-slate-800/50">
        <div className="flex flex-col items-center gap-2 pt-1 border-r border-white/5 pr-4 flex-shrink-0">
          <span className="text-xs font-bold text-slate-400 font-mono">{activity.time}</span>
          <div className={`p-2 rounded-lg ${categoryColors[activity.category]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between">
            <h4 className="text-lg font-bold text-white group-hover:text-amber-500 transition-colors uppercase tracking-tight">
              {activity.title}
            </h4>
            <div className="flex flex-col items-end">
              <div className="flex items-center text-emerald-400 font-mono text-sm">
                <DollarSign className="w-3 h-3" />
                {isEditing ? (
                  <input
                    autoFocus
                    className="bg-slate-700 w-16 px-1 rounded border-none outline-none"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
                  />
                ) : (
                  <span onClick={() => setIsEditing(true)} className="cursor-pointer hover:underline">
                    {activity.estimatedCost}
                  </span>
                )}
              </div>
              <Badge variant="outline" className={`mt-1 capitalize text-[10px] py-0 ${categoryColors[activity.category]}`}>
                {activity.category}
              </Badge>
            </div>
          </div>

          <p className="text-sm text-slate-400 leading-relaxed font-body">
            {activity.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate max-w-[200px]">{activity.location}</span>
            </div>
            {activity.tips && (
              <div className="flex items-center gap-1.5 text-xs text-amber-500/80 italic">
                <Info className="w-3.5 h-3.5" />
                <span>{activity.tips}</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
