// Einrichtungstypen der ordnungsrechtlichen Unterbringung (ASOG) und ihre Farben.

export const TYP_COLORS: Record<string, string> = {
  hotel: '#C2703D', // Terrakotta
  hostel: '#D9A441', // Ocker
  pension: '#A8836B', // warmes Braun
  wohnheim: '#177E89', // Petrol
  gemeinschaftsunterkunft: '#4E8098', // Graublau
  sonstiges: '#8A9598', // neutrales Grau
}

export const TYP_LABELS: Record<string, string> = {
  hotel: 'Hotel',
  hostel: 'Hostel',
  pension: 'Pension',
  wohnheim: 'Wohnheim',
  gemeinschaftsunterkunft: 'Gemeinschaftsunterkunft',
  sonstiges: 'Sonstiges',
}

export const TYPEN = Object.keys(TYP_COLORS)

/** Gewerbliche Beherbergung (Hotel/Hostel/Pension) vs. Wohnheim/GU. */
export function isGewerblich(typ: string): boolean {
  return typ === 'hotel' || typ === 'hostel' || typ === 'pension'
}

export const BEZIRKE = [
  'Charlottenburg-Wilmersdorf',
  'Friedrichshain-Kreuzberg',
  'Lichtenberg',
  'Marzahn-Hellersdorf',
  'Mitte',
  'Neukölln',
  'Pankow',
  'Reinickendorf',
  'Spandau',
  'Steglitz-Zehlendorf',
  'Tempelhof-Schöneberg',
  'Treptow-Köpenick',
] as const

export const KONFIDENZ_OPTIONS = ['hoch', 'mittel', 'niedrig'] as const
