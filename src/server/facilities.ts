import { createServerFn } from '@tanstack/react-start'
import { db } from '../db'
import { facilities } from '../db/schema'
import { eq } from 'drizzle-orm'

export type FacilityInput = {
  name: string
  typ: string
  adresse?: string | null
  bezirk: string
  lat: number
  lng: number
  standortGenau?: boolean
  betreiber?: string | null
  nutzendeBezirke?: string
  kapazitaet?: number | null
  kostenProNacht?: number | null
  seit?: string | null
  probleme?: string | null
  beschreibung?: string | null
  quellen?: string
  konfidenz?: string | null
  verifiziert?: boolean
}

export const getFacilities = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(facilities).all()
})

export const createFacility = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: FacilityInput }) => {
    const result = await db
      .insert(facilities)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
    return result[0]
  },
)

export const updateFacility = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: FacilityInput & { id: number } }) => {
    const { id, ...rest } = data
    const result = await db
      .update(facilities)
      .set({ ...rest, updatedAt: new Date() })
      .where(eq(facilities.id, id))
      .returning()
    return result[0]
  },
)

export const deleteFacility = createServerFn({ method: 'POST' }).handler(
  async ({ data: id }: { data: number }) => {
    await db.delete(facilities).where(eq(facilities.id, id))
    return { success: true }
  },
)
