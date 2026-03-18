'use client'

import { DayPlan } from '@/types'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import ActivityCard from './ActivityCard'
import { Calendar, MapPin } from 'lucide-react'
import { format } from 'date-fns'

interface DayBlockProps {
  day: DayPlan
  index: number
}

export default function DayBlock({ day, index }: DayBlockProps) {
  const formattedDate = format(new Date(day.date), 'EEEE, MMM do')

  return (
    <Accordion className="w-full">
      <AccordionItem value={`item-${index}`} className="border-white/10 bg-slate-900/40 rounded-2xl overflow-hidden mb-4">
        <AccordionTrigger className="hover:no-underline px-6 py-4 group">
          <div className="flex items-center gap-6 text-left">
            <div className="w-12 h-12 rounded-xl bg-amber-500 flex flex-col items-center justify-center text-slate-950 flex-shrink-0 group-data-[state=open]:scale-110 transition-transform">
              <span className="text-[10px] font-bold uppercase leading-none">Day</span>
              <span className="text-xl font-bold leading-none">{day.day}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-amber-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                {formattedDate}
              </p>
              <h3 className="text-xl font-display font-bold text-white group-hover:text-amber-500 transition-colors">{day.theme}</h3>
            </div>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-6 pb-6 pt-2">
          <div className="space-y-4 pt-4 border-t border-white/5">
            {day.activities.map((activity, itemIdx) => (
              <ActivityCard
                key={`${index}-${itemIdx}`}
                activity={activity}
                dayIndex={index}
                activityIndex={itemIdx}
              />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
