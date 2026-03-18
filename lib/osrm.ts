import { RouteResult } from '@/types'

// Fetch a driving route between two or more coordinate pairs
export async function getRoute(
  waypoints: [number, number][],   // [lng, lat] pairs
  profile: 'driving' | 'cycling' | 'foot' = 'driving'
): Promise<RouteResult> {
  const coords = waypoints.map(([lng, lat]) => `${lng},${lat}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/${profile}/`
            + `${coords}?overview=full&geometries=geojson&steps=true`
  
  const res = await fetch(url, {
    headers: { 'User-Agent': 'TripPlannerApp/1.0' }
  })
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(`OSRM error: ${errorData.code || res.statusText}`)
  }
  
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error(`OSRM error: ${data.code}`)
  
  const route = data.routes[0]
  return {
    geometry: route.geometry,                     // GeoJSON LineString
    distance: route.distance,                     // metres
    duration: route.duration,                     // seconds
    steps: route.legs.flatMap((leg: any) =>
      leg.steps.map((s: any) => ({
        instruction: s.maneuver.instruction ?? s.name,
        distance: s.distance,
        duration: s.duration,
        name: s.name,
      }))
    )
  }
}

// Format metres to human-readable
export function formatDistance(metres: number): string {
  return metres < 1000
    ? `${Math.round(metres)} m`
    : `${(metres / 1000).toFixed(1)} km`
}

// Format seconds to human-readable
export function formatDuration(seconds: number): string {
  const m = Math.round(seconds / 60)
  return m < 60 ? `${m} min` : `${Math.floor(m/60)}h ${m % 60}min`
}
