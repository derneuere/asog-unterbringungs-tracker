// Design-Token des ASOG-Unterbringungs-Trackers — von Startseite,
// Einrichtungsseiten und Admin geteilt. Sachliches Petrol/Dunkelblau/Warmgrau-Schema.
import { TYP_COLORS, TYP_LABELS } from './typen'

export const DEEP = '#0E2A32' // dunkles Petrolblau (Hintergründe)
export const PETROL = '#177E89' // Hauptakzent
export const NIGHT = '#123B46' // Zwischenton
export const SAND = '#EAE6DC' // Warmgrau (helle Flächen)
export const AMBER = '#D9A441' // Ocker-Akzent (gewerbliche Beherbergung)
export const INK = '#1C2528' // Text auf hell

export const display = { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 } as const
export const body = { fontFamily: "'Inter', 'Segoe UI', 'Helvetica Neue', sans-serif" } as const

export const TYP_CHIP: Record<string, { bg: string; fg: string; label: string }> = Object.fromEntries(
  Object.entries(TYP_COLORS).map(([typ, color]) => [
    typ,
    { bg: color, fg: '#fff', label: (TYP_LABELS[typ] || typ).toUpperCase() },
  ]),
)

export const FONT_LINKS = [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap',
  },
]
