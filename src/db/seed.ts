import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { drizzle } from 'drizzle-orm/libsql'
import { createClient } from '@libsql/client'
import { facilities, housingStats } from './schema'

const client = createClient({ url: 'file:./sqlite.db' })
const db = drizzle(client)

// Zentren der 12 Berliner Bezirke — Fallback, wenn eine Einrichtung keine
// Koordinaten hat. Solche Standorte werden als approximiert gekennzeichnet.
const BEZIRKSZENTRUM: Record<string, { lat: number; lng: number }> = {
  Mitte: { lat: 52.5316, lng: 13.3884 },
  'Friedrichshain-Kreuzberg': { lat: 52.5065, lng: 13.4425 },
  Pankow: { lat: 52.5983, lng: 13.4348 },
  'Charlottenburg-Wilmersdorf': { lat: 52.5001, lng: 13.2847 },
  Spandau: { lat: 52.5361, lng: 13.1999 },
  'Steglitz-Zehlendorf': { lat: 52.4351, lng: 13.2417 },
  'Tempelhof-Schöneberg': { lat: 52.4471, lng: 13.3852 },
  Neukölln: { lat: 52.4415, lng: 13.4501 },
  'Treptow-Köpenick': { lat: 52.4187, lng: 13.5757 },
  'Marzahn-Hellersdorf': { lat: 52.5301, lng: 13.5766 },
  Lichtenberg: { lat: 52.5323, lng: 13.5011 },
  Reinickendorf: { lat: 52.6042, lng: 13.2946 },
}

/** Normalisiert Bezirksangaben wie "Pankow (Berlin-Buch)" auf den Bezirksnamen. */
function normalizeBezirk(raw: string): string {
  const stripped = raw.replace(/\s*\(.*\)\s*$/, '').trim()
  if (BEZIRKSZENTRUM[stripped]) return stripped
  const match = Object.keys(BEZIRKSZENTRUM).find((b) => stripped.startsWith(b))
  return match || stripped
}

type RechercheEinrichtung = {
  name: string
  typ: string
  adresse: string | null
  bezirk: string
  lat: number | null
  lng: number | null
  betreiber: string | null
  nutzendeBezirke: string[] | null
  kapazitaet: number | null
  kostenProNacht: number | null
  seit: string | null
  probleme: string | null
  beschreibung: string | null
  quellen: Array<{ titel: string; url: string }> | null
  verifiziert: boolean | null
  konfidenz: string | null
}

type RechercheStatistik = {
  bezirk: string
  jahr: number
  kennzahl: string
  wert: number
  quelle: string | null
}

async function seed() {
  const raw = readFileSync(resolve('./data/recherche.json'), 'utf-8')
  const data = JSON.parse(raw) as {
    einrichtungen: RechercheEinrichtung[]
    statistik: RechercheStatistik[]
  }

  console.log('Clearing existing rows...')
  await db.delete(facilities)
  await db.delete(housingStats)

  console.log(`Seeding ${data.einrichtungen.length} Einrichtungen...`)
  const rows = data.einrichtungen.map((e) => {
    const bezirk = normalizeBezirk(e.bezirk)
    const hasCoords = e.lat != null && e.lng != null
    const zentrum = BEZIRKSZENTRUM[bezirk] || BEZIRKSZENTRUM.Mitte
    // Standort gilt als approximiert, wenn Koordinaten fehlen oder keine
    // (genaue) Adresse dokumentiert ist.
    const standortGenau = hasCoords && !!e.adresse
    return {
      name: e.name,
      typ: e.typ || 'sonstiges',
      adresse: e.adresse ?? null,
      bezirk,
      lat: hasCoords ? (e.lat as number) : zentrum.lat,
      lng: hasCoords ? (e.lng as number) : zentrum.lng,
      standortGenau,
      betreiber: e.betreiber ?? null,
      nutzendeBezirke: JSON.stringify(e.nutzendeBezirke ?? []),
      kapazitaet: typeof e.kapazitaet === 'number' ? e.kapazitaet : null,
      kostenProNacht: typeof e.kostenProNacht === 'number' ? e.kostenProNacht : null,
      seit: e.seit ?? null,
      probleme: e.probleme ?? null,
      beschreibung: e.beschreibung ?? null,
      quellen: JSON.stringify(e.quellen ?? []),
      konfidenz: e.konfidenz ?? null,
      verifiziert: e.verifiziert === true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  })
  await db.insert(facilities).values(rows)

  console.log(`Seeding ${data.statistik.length} Statistik-Kennzahlen...`)
  await db.insert(housingStats).values(
    data.statistik.map((s) => ({
      bezirk: s.bezirk,
      jahr: s.jahr,
      kennzahl: s.kennzahl,
      wert: s.wert,
      quelle: s.quelle ?? null,
    })),
  )

  const approx = rows.filter((r) => !r.standortGenau).length
  console.log(`Seed complete! ${rows.length} Einrichtungen (${approx} mit approximiertem Standort), ${data.statistik.length} Kennzahlen.`)
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
