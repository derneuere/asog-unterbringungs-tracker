import { useEffect, useRef } from 'react'
import { TYP_COLORS } from '../lib/typen'

// Leaflet-Karte für die Einrichtungs-Detailseite: ein Marker, Farbe nach Typ.
// Bei approximiertem Standort wird zusätzlich ein Unsicherheitsradius gezeichnet.

interface FacilityMapProps {
  lat: number
  lng: number
  name: string
  typ: string
  standortGenau: boolean
}

export default function FacilityMap({ lat, lng, name, typ, standortGenau }: FacilityMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return

    let map: any

    import('leaflet').then((L) => {
      const lib = L.default
      if (!mapRef.current) return

      map = lib.map(mapRef.current, {
        scrollWheelZoom: false,
      }).setView([lat, lng], standortGenau ? 14 : 12)

      lib.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19,
      }).addTo(map)

      const color = TYP_COLORS[typ] || TYP_COLORS.sonstiges

      if (!standortGenau) {
        lib.circle([lat, lng], {
          radius: 900,
          color,
          weight: 1.5,
          dashArray: '6 6',
          fillColor: color,
          fillOpacity: 0.08,
        }).addTo(map)
      }

      const marker = lib.circleMarker([lat, lng], {
        radius: 10,
        color: '#fff',
        weight: 2.5,
        fillColor: color,
        fillOpacity: 0.95,
      }).addTo(map)

      marker.bindTooltip(standortGenau ? name : `${name} (Standort approximiert)`, {
        direction: 'top',
        offset: [0, -10],
        className: 'bezirk-tooltip',
      })
    })

    return () => {
      if (map) map.remove()
    }
  }, [lat, lng, name, typ, standortGenau])

  return <div ref={mapRef} className="h-full w-full" />
}
