// Abgeleitete Kennzahlen und Parser für den ASOG-Unterbringungs-Tracker.
import { isGewerblich } from './typen'

export type TrackerFacility = {
  id: number
  name: string
  typ: string
  adresse: string | null
  bezirk: string
  lat: number
  lng: number
  standortGenau: boolean
  betreiber: string | null
  nutzendeBezirke: string | null
  kapazitaet: number | null
  kostenProNacht: number | null
  seit: string | null
  probleme: string | null
  beschreibung: string | null
  quellen: string | null
  konfidenz: string | null
  verifiziert: boolean
}

export type Quelle = { titel: string; url: string }

export function parseQuellen(f: TrackerFacility): Quelle[] {
  if (!f.quellen) return []
  try {
    const parsed = typeof f.quellen === 'string' ? JSON.parse(f.quellen) : f.quellen
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function parseNutzendeBezirke(f: TrackerFacility): string[] {
  if (!f.nutzendeBezirke) return []
  try {
    const parsed = typeof f.nutzendeBezirke === 'string' ? JSON.parse(f.nutzendeBezirke) : f.nutzendeBezirke
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Summe der dokumentierten Plätze über alle Einrichtungen. */
export function totalKapazitaet(list: TrackerFacility[]): number {
  return list.reduce((sum, f) => sum + (f.kapazitaet || 0), 0)
}

export type TypBreakdown = { typ: string; count: number; kapazitaet: number }

export function typBreakdown(list: TrackerFacility[]): TypBreakdown[] {
  const map: Record<string, TypBreakdown> = {}
  list.forEach((f) => {
    if (!map[f.typ]) map[f.typ] = { typ: f.typ, count: 0, kapazitaet: 0 }
    map[f.typ].count += 1
    map[f.typ].kapazitaet += f.kapazitaet || 0
  })
  return Object.values(map).sort((a, b) => b.count - a.count || b.kapazitaet - a.kapazitaet)
}

/** Aufteilung gewerbliche Beherbergung (Hotel/Hostel/Pension) vs. Wohnheim/GU. */
export function gewerblichSplit(list: TrackerFacility[]): {
  gewerblich: { count: number; kapazitaet: number }
  heime: { count: number; kapazitaet: number }
} {
  const gewerblich = { count: 0, kapazitaet: 0 }
  const heime = { count: 0, kapazitaet: 0 }
  list.forEach((f) => {
    const target = isGewerblich(f.typ) ? gewerblich : heime
    target.count += 1
    target.kapazitaet += f.kapazitaet || 0
  })
  return { gewerblich, heime }
}

export type BezirkRank = { bezirk: string; count: number; kapazitaet: number }

/** Ranking der Bezirke nach dokumentierten Plätzen (Standort-Bezirk). */
export function bezirkRanking(list: TrackerFacility[]): BezirkRank[] {
  const map: Record<string, BezirkRank> = {}
  list.forEach((f) => {
    if (!map[f.bezirk]) map[f.bezirk] = { bezirk: f.bezirk, count: 0, kapazitaet: 0 }
    map[f.bezirk].count += 1
    map[f.bezirk].kapazitaet += f.kapazitaet || 0
  })
  return Object.values(map).sort((a, b) => b.kapazitaet - a.kapazitaet || b.count - a.count)
}

export function fmt(n: number): string {
  return n.toLocaleString('de-DE')
}

export function fmtEuro(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio. €`
  return `${fmt(n)} €`
}

// ---------------------------------------------------------------------------
// Statistik (housing_stats)

export type StatRow = {
  id: number
  bezirk: string
  jahr: number
  kennzahl: string
  wert: number
  quelle: string | null
}

export type YearValue = { jahr: number; wert: number; quelle: string | null }

/** Zeitreihe einer Kennzahl für einen Bezirk (aufsteigend nach Jahr). */
export function kennzahlSeries(stats: StatRow[], kennzahl: string, bezirk = 'Berlin'): YearValue[] {
  return stats
    .filter((s) => s.kennzahl === kennzahl && s.bezirk === bezirk)
    .map((s) => ({ jahr: s.jahr, wert: s.wert, quelle: s.quelle }))
    .sort((a, b) => a.jahr - b.jahr)
}

/** Zeitreihe „untergebrachte wohnungslose Personen" Berlin-weit (Stichtag 31.01.). */
export function untergebrachteSeries(stats: StatRow[]): YearValue[] {
  return kennzahlSeries(stats, 'wohnungslose_untergebrachte_personen_31_01', 'Berlin')
}

/** Neuester Berlin-weiter Wert „untergebrachte wohnungslose Personen". */
export function latestUntergebrachte(stats: StatRow[]): YearValue | null {
  const serie = untergebrachteSeries(stats)
  return serie[serie.length - 1] || null
}

/** Kosten-Zeitreihe: ASOG-Kosten (bis 2017) und Gesamtkosten Unterbringung (ab 2023). */
export function kostenSeries(stats: StatRow[]): Array<YearValue & { kennzahl: string }> {
  return stats
    .filter(
      (s) =>
        s.bezirk === 'Berlin' &&
        (s.kennzahl === 'kosten_asog_unterbringung_euro' ||
          s.kennzahl === 'kosten_unterkunft_wohnungslose_gesamt_euro'),
    )
    .map((s) => ({ jahr: s.jahr, wert: s.wert, quelle: s.quelle, kennzahl: s.kennzahl }))
    .sort((a, b) => a.jahr - b.jahr)
}

/** ASOG-untergebrachte Personen je Bezirk (2016er Erhebung — einzige bezirksscharfe Zeitscheibe). */
export function asogBezirkswerte(stats: StatRow[]): Array<{ bezirk: string; jahr: number; wert: number }> {
  return stats
    .filter((s) => s.kennzahl === 'asog_untergebrachte_personen' && s.bezirk !== 'Berlin')
    .map((s) => ({ bezirk: s.bezirk, jahr: s.jahr, wert: s.wert }))
    .sort((a, b) => b.wert - a.wert)
}

// ---------------------------------------------------------------------------
// Slugs

/** SEO-Slug für Einrichtungs-Detailseiten: kebab-case-Name + ID. Die ID am Ende ist maßgeblich. */
export function facilitySlug(f: { id: number; name: string }): string {
  const base = f.name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
  return `${base}-${f.id}`
}

/** Liest die Einrichtungs-ID aus einem Slug ("...-12" → 12). */
export function idFromSlug(slug: string): number {
  return Number(slug.split('-').pop())
}
