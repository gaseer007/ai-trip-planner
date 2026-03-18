'use client'

import { Itinerary } from '@/types'

interface BudgetPanelProps {
  itinerary: Itinerary
}

export default function BudgetPanel({ itinerary }: BudgetPanelProps) {
  return (
    <div className="sticky top-0 z-30 w-full bg-slate-950/80 backdrop-blur-md border-y border-white/5 py-4 shadow-lg">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">
          Estimated Trip Budget
        </span>
        <div className="flex items-center gap-2 px-4 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/20">
          <span className="text-2xl font-display font-bold text-amber-500">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: itinerary.currency }).format(itinerary.budgetTotal)}
          </span>
        </div>
      </div>
    </div>
  )
}
