// Forward geocode: text → coordinates
export async function geocode(query: string): Promise<{
  lat: number; lng: number; displayName: string
} | null> {
  const url = `https://nominatim.openstreetmap.org/search`
            + `?q=${encodeURIComponent(query)}&format=json&limit=1`
  const res = await fetch(url, {
    headers: { 
      'Accept-Language': 'en', 
      'User-Agent': 'TripPlannerApp/1.0' 
    }
  })
  const data = await res.json()
  if (!data.length) return null
  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
    displayName: data[0].display_name,
  }
}

// Reverse geocode: coordinates → city/place name
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const url = `https://nominatim.openstreetmap.org/reverse`
            + `?lat=${lat}&lon=${lng}&format=json`
  const res = await fetch(url, {
    headers: { 
      'Accept-Language': 'en', 
      'User-Agent': 'TripPlannerApp/1.0' 
    }
  })
  const data = await res.json()
  return data.address?.city
      ?? data.address?.town
      ?? data.address?.village
      ?? data.display_name
}
