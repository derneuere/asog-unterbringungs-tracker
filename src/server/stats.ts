import { createServerFn } from '@tanstack/react-start'
import { db } from '../db'
import { housingStats } from '../db/schema'
import { eq } from 'drizzle-orm'

export const getStats = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(housingStats).all()
})

export const upsertStat = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: {
    id?: number
    bezirk: string
    jahr: number
    kennzahl: string
    wert: number
    quelle?: string | null
  }}) => {
    if (data.id) {
      const { id, ...rest } = data
      const result = await db
        .update(housingStats)
        .set(rest)
        .where(eq(housingStats.id, id))
        .returning()
      return result[0]
    }
    const result = await db.insert(housingStats).values(data).returning()
    return result[0]
  },
)

export const deleteStat = createServerFn({ method: 'POST' }).handler(
  async ({ data: id }: { data: number }) => {
    await db.delete(housingStats).where(eq(housingStats.id, id))
    return { success: true }
  },
)
