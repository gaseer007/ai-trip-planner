import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Itinerary } from '@/types'

interface ItineraryState {
  activeItinerary: Itinerary | null
  loading: boolean
  setActiveItinerary: (itinerary: Itinerary | null) => void
  setLoading: (loading: boolean) => void
  updateActivityCost: (dayIndex: number, activityIndex: number, cost: number) => void
}

export const useItineraryStore = create<ItineraryState>()(
  persist(
    (set) => ({
      activeItinerary: null,
      loading: false,
      setActiveItinerary: (itinerary) => set({ activeItinerary: itinerary }),
      setLoading: (loading) => set({ loading }),
      updateActivityCost: (dayIndex, activityIndex, cost) => set((state) => {
        if (!state.activeItinerary) return state
        
        const newDays = [...state.activeItinerary.days]
        const oldCost = newDays[dayIndex].activities[activityIndex].estimatedCost
        newDays[dayIndex].activities[activityIndex].estimatedCost = cost
        
        const budgetSpent = (state.activeItinerary.budgetSpent || 0) - oldCost + cost
        
        return {
          activeItinerary: {
            ...state.activeItinerary,
            days: newDays,
            budgetSpent
          }
        }
      })
    }),
    {
      name: 'itinerary-storage'
    }
  )
)
