export interface DayActivity {
  time: string
  title: string
  description: string
  location: string
  lat?: number
  lng?: number
  estimatedCost: number
  category: 'transport' | 'food' | 'attraction' | 'accommodation' | 'other'
  tips?: string
}

export interface DayPlan {
  day: number
  date: string
  theme: string
  activities: DayActivity[]
  dayBudget: number
}

export interface Itinerary {
  id: string
  title: string
  destination: string
  startDate: string
  endDate: string
  budgetTotal: number
  budgetSpent: number
  currency: string
  days: DayPlan[]
  status: 'draft' | 'active' | 'completed'
  created_at?: string
  updated_at?: string
}

export interface DiscoverySpot {
  name: string
  category: 'food' | 'event' | 'attraction' | 'hidden_gem'
  description: string
  lat: number
  lng: number
  estimatedCost?: string
  bestTime?: string
  rating?: number
  tags: string[]
}

export interface RouteResult {
  geometry: GeoJSON.LineString
  distance: number   // metres
  duration: number   // seconds
  steps: OSRMStep[]
}

export interface OSRMStep {
  instruction: string
  distance: number
  duration: number
  name: string
}

export interface UserProfile {
  id: string
  displayName: string
  avatarUrl: string
  tripsCount: number
  streakDays: number
  lastTripDate: string
}
