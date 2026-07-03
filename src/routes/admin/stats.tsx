import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { getStats, upsertStat, deleteStat } from '../../server/stats'
import { fmt } from '../../lib/design-data'
import { AMBER, DEEP, PETROL, display } from '../../lib/campaign'
import { BEZIRKE } from '../../lib/typen'

export const Route = createFileRoute('/admin/stats')({
  component: StatsAdmin,
})

const cellInput =
  'w-full border-2 border-black/10 bg-white px-2 py-1 text-sm font-medium focus:border-[#177E89] focus:outline-none'

const BEZIRK_OPTIONS = ['Berlin', 'Berlin und Brandenburg', ...BEZIRKE]

function StatsAdmin() {
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any | null>(null)
  const [adding, setAdding] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await getStats()
    setStats(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSave = async () => {
    if (editing) {
      await upsertStat({ data: editing })
      setEditing(null)
      setAdding(false)
      load()
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Kennzahl wirklich löschen?')) {
      await deleteStat({ data: id })
      load()
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-black/30">Laden…</p>
      </main>
    )
  }

  const sorted = [...stats].sort(
    (a, b) => b.jahr - a.jahr || a.kennzahl.localeCompare(b.kennzahl) || a.bezirk.localeCompare(b.bezirk),
  )

  const editRow = (s: any) => (
    <>
      <td className="px-4 py-2.5">
        <select value={editing.bezirk} onChange={(e) => setEditing({ ...editing, bezirk: e.target.value })} className={cellInput}>
          {BEZIRK_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </td>
      <td className="px-4 py-2.5">
        <input type="number" value={editing.jahr} onChange={(e) => setEditing({ ...editing, jahr: parseInt(e.target.value) })} className={`${cellInput} w-24`} />
      </td>
      <td className="px-4 py-2.5">
        <input value={editing.kennzahl} onChange={(e) => setEditing({ ...editing, kennzahl: e.target.value })} className={`${cellInput} font-mono text-xs`} />
      </td>
      <td className="px-4 py-2.5 text-right">
        <input type="number" step="any" value={editing.wert} onChange={(e) => setEditing({ ...editing, wert: parseFloat(e.target.value) })} className={`${cellInput} w-32 text-right`} />
      </td>
      <td className="px-4 py-2.5">
        <input value={editing.quelle || ''} onChange={(e) => setEditing({ ...editing, quelle: e.target.value })} className={cellInput} />
      </td>
      <td className="whitespace-nowrap px-4 py-2.5 text-right">
        <button onClick={handleSave} className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline" style={{ color: PETROL }}>
          Speichern
        </button>
        <button onClick={() => { setEditing(null); setAdding(false) }} className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:underline">
          Abbrechen
        </button>
      </td>
    </>
  )

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="h-1.5 w-24" style={{ backgroundColor: PETROL }} />
          <h1 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.7rem' }}>
            Unterbringungs-Statistik.
          </h1>
          <p className="mt-2 max-w-xl text-sm font-medium text-black/50">
            Kennzahlen zur Unterbringung wohnungsloser Menschen — aus amtlicher Statistik
            und Senatsantworten auf Schriftliche Anfragen.
          </p>
        </div>
        <button
          onClick={() => {
            setAdding(true)
            setEditing({ bezirk: 'Berlin', jahr: new Date().getFullYear(), kennzahl: '', wert: 0, quelle: '' })
          }}
          className="rounded-full px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] transition-transform hover:scale-105"
          style={{ backgroundColor: AMBER, color: DEEP }}
        >
          + Neue Kennzahl
        </button>
      </div>

      <div className="mt-5 overflow-x-auto border-2 bg-white" style={{ borderColor: DEEP }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: DEEP }}>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Bezirk</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Jahr</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Kennzahl</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Wert</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Quelle</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {adding && editing && !editing.id && (
              <tr className="border-b border-black/5 bg-[#EEF6F7]">{editRow(editing)}</tr>
            )}
            {sorted.map((s) => (
              <tr key={s.id} className="border-b border-black/5 last:border-0 hover:bg-[#EEF6F7]">
                {editing?.id === s.id ? (
                  editRow(s)
                ) : (
                  <>
                    <td className="whitespace-nowrap px-4 py-2.5 font-bold">{s.bezirk}</td>
                    <td className="px-4 py-2.5 tabular-nums font-medium">{s.jahr}</td>
                    <td className="max-w-xs px-4 py-2.5 font-mono text-xs text-black/70">{s.kennzahl}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-bold">{fmt(s.wert)}</td>
                    <td className="max-w-sm truncate px-4 py-2.5 text-xs font-medium text-black/50" title={s.quelle || ''}>
                      {s.quelle || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      <button onClick={() => { setAdding(false); setEditing({ ...s }) }} className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline" style={{ color: PETROL }}>
                        Bearbeiten
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:text-red-700 hover:underline">
                        Löschen
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
