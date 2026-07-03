import { sqliteTable, int, text, real, integer } from 'drizzle-orm/sqlite-core'

// Einrichtungen, die von Berliner Bezirken für die ordnungsrechtliche
// Unterbringung wohnungsloser Menschen nach ASOG genutzt werden.
export const facilities = sqliteTable('facilities', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  // 'hotel' | 'hostel' | 'pension' | 'wohnheim' | 'gemeinschaftsunterkunft' | 'sonstiges'
  typ: text().notNull(),
  adresse: text(), // null = Adresse nicht öffentlich dokumentiert
  bezirk: text().notNull(), // einer der 12 Berliner Bezirke
  lat: real().notNull(),
  lng: real().notNull(),
  // false = Standort approximiert (z.B. Bezirkszentrum, weil Adresse ungenau/unbekannt)
  standortGenau: integer('standort_genau', { mode: 'boolean' }).notNull().default(true),
  betreiber: text(),
  nutzendeBezirke: text('nutzende_bezirke'), // JSON array of strings
  kapazitaet: int(), // Plätze, null = nicht dokumentiert
  kostenProNacht: real('kosten_pro_nacht'), // Euro pro Person und Nacht, null = nicht dokumentiert
  seit: text(), // Freitext: seit wann die Einrichtung genutzt wird
  probleme: text(), // dokumentierte Probleme (Freitext, mit Quellenbezug)
  beschreibung: text(),
  quellen: text(), // JSON array of {titel, url}
  konfidenz: text(), // 'hoch' | 'mittel' | 'niedrig'
  verifiziert: integer({ mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

// Kennzahlen zur Unterbringung wohnungsloser Menschen (amtliche Statistik,
// Senatsantworten auf Schriftliche Anfragen, Bezirksangaben).
export const housingStats = sqliteTable('housing_stats', {
  id: int().primaryKey({ autoIncrement: true }),
  bezirk: text().notNull(), // Bezirk, 'Berlin' oder 'Berlin und Brandenburg'
  jahr: int().notNull(),
  kennzahl: text().notNull(), // z.B. 'wohnungslose_untergebrachte_personen_31_01'
  wert: real().notNull(),
  quelle: text(),
})
