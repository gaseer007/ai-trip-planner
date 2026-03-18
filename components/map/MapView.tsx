'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import 'maplibre-gl/dist/maplibre-gl.css'

export default function MapView() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    if (map.current) return

    const initMap = async () => {
      const maplibregl = (await import('maplibre-gl')).default

      const latParam = searchParams.get('lat')
      const lngParam = searchParams.get('lng')
      const nameParam = searchParams.get('name')
      const pointsParam = searchParams.get('points')

      let initialCenter: [number, number] = [77.5946, 12.9716] // Bangalore
      let initialZoom = 12
      let points: any[] = []

      if (latParam && lngParam) {
        initialCenter = [parseFloat(lngParam), parseFloat(latParam)]
        initialZoom = 15
      } else if (pointsParam) {
        try {
          points = JSON.parse(pointsParam)
          if (points.length > 0) {
            initialCenter = [points[0].lng, points[0].lat]
          }
        } catch (e) {
          console.error('Failed to parse points:', e)
        }
      }

      map.current = new maplibregl.Map({
        container: mapContainer.current!,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: initialCenter,
        zoom: initialZoom,
      })

      map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

      // Handle points (multiple markers)
      if (points.length > 0) {
        const bounds = new maplibregl.LngLatBounds()
        points.forEach((p: any) => {
          if (p.lat && p.lng) {
            const marker = new maplibregl.Marker()
              .setLngLat([p.lng, p.lat])
              .setPopup(new maplibregl.Popup().setHTML(`
                <div class="p-1">
                  <p class="font-bold text-slate-800">${p.name}</p>
                  ${p.day ? `<p class="text-[10px] text-slate-500 uppercase font-bold">Day ${p.day}</p>` : ''}
                </div>
              `))
              .addTo(map.current)
            bounds.extend([p.lng, p.lat])
          }
        })
        
        map.current.on('load', () => {
          map.current.fitBounds(bounds, { padding: 100, maxZoom: 15 })
        })
      } else if (latParam && lngParam) {
        // Handle single marker
        new maplibregl.Marker()
          .setLngLat(initialCenter)
          .setPopup(new maplibregl.Popup().setHTML(`<b>${nameParam || 'Selected Spot'}</b>`))
          .addTo(map.current)
          .togglePopup()
      }

      // Simple OSRM test on click
      map.current.on('click', async (e: any) => {
        console.log('Map clicked at:', e.lngLat)
        const { lng, lat } = e.lngLat
        
        new maplibregl.Marker()
          .setLngLat([lng, lat])
          .setPopup(new maplibregl.Popup().setHTML(`Coordinates: ${lng.toFixed(4)}, ${lat.toFixed(4)}`))
          .addTo(map.current)
      })
    }

    initMap()

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [])

  return (
    <div className="w-full h-full min-h-screen bg-slate-900">
      <div 
        ref={mapContainer} 
        id="map-container"
        style={{ width: '100%', height: '100vh' }} 
      />
    </div>
  )
}
