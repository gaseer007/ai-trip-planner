'use client'

import maplibregl from 'maplibre-gl'

export function createMarkerElement(day: number, color: string) {
  const el = document.createElement('div')
  el.className = 'marker'
  el.style.width = '32px'
  el.style.height = '32px'
  el.style.borderRadius = '50%'
  el.style.backgroundColor = color
  el.style.border = '2px solid white'
  el.style.display = 'flex'
  el.style.alignItems = 'center'
  el.style.justifyContent = 'center'
  el.style.color = '#0F172A'
  el.style.fontWeight = 'bold'
  el.style.fontSize = '12px'
  el.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
  el.innerText = day.toString()
  return el
}

export function createPopupContent(title: string, time: string, cost: string) {
  return `
    <div class="p-2 min-w-[150px] font-body">
      <h4 class="font-display font-bold text-slate-900 border-b border-slate-100 pb-1 mb-1">${title}</h4>
      <div class="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold tracking-tight">
        <span>${time}</span>
        <span class="text-emerald-600">${cost}</span>
      </div>
    </div>
  `
}
