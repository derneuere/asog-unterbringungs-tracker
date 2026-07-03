import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { getFacilities, createFacility, updateFacility, deleteFacility } from '../../server/facilities'
import { BEZIRKE, KONFIDENZ_OPTIONS, TYPEN, TYP_LABELS } from '../../lib/typen'
import { fmt } from '../../lib/design-data'
import { AMBER, DEEP, PETROL, TYP_CHIP, display } from '../../lib/campaign'

export const Route = createFileRoute('/admin/')({
  component: FacilitiesAdmin,
})

const inputCls =
  'w-full border-2 border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-[#177E89] focus:outline-none'
const labelCls = 'mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50'

function FacilitiesAdmin() {
  const [facilities, setFacilities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const data = await getFacilities()
    setFacilities(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    if (!filter) return facilities
    const f = filter.toLowerCase()
    return facilities.filter(
      (e) =>
        e.name.toLowerCase().includes(f) ||
        e.bezirk.toLowerCase().includes(f) ||
        (e.betreiber || '').toLowerCase().includes(f) ||
        e.typ.includes(f),
    )
  }, [facilities, filter])

  const emptyFacility = {
    name: '',
    typ: 'wohnheim',
    adresse: '',
    bezirk: BEZIRKE[0],
    lat: 52.52,
    lng: 13.405,
    standortGenau: true,
    betreiber: '',
    nutzendeBezirke: '[]',
    kapazitaet: null,
    kostenProNacht: null,
    seit: '',
    probleme: '',
    beschreibung: '',
    quellen: '[]',
    konfidenz: 'mittel',
    verifiziert: false,
  }

  const handleSave = async (data: any) => {
    if (data.id) {
      await updateFacility({ data })
    } else {
      await createFacility({ data })
    }
    setShowForm(false)
    setEditing(null)
    load()
  }

  const handleDelete = async (id: number) => {
    if (confirm('Einrichtung wirklich löschen?')) {
      await deleteFacility({ data: id })
      load()
    }
  }

  if (loading) {
    return (
      <Wrapper>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-black/30">Laden…</p>
      </Wrapper>
    )
  }

  if (showForm || editing) {
    return (
      <Wrapper>
        <FacilityForm
          initial={editing || emptyFacility}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null) }}
        />
      </Wrapper>
    )
  }

  return (
    <Wrapper>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="h-1.5 w-24" style={{ backgroundColor: PETROL }} />
          <h1 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.7rem' }}>
            {fmt(facilities.length)} Einrichtungen.
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Suchen: Name, Bezirk, Betreiber, Typ…"
            className="w-72 border-2 border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-[#177E89] focus:outline-none"
          />
          <button
            onClick={() => setShowForm(true)}
            className="rounded-full px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] transition-transform hover:scale-105"
            style={{ backgroundColor: AMBER, color: DEEP }}
          >
            + Neue Einrichtung
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto border-2 bg-white" style={{ borderColor: DEEP }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: DEEP }}>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Name</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Typ</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Bezirk</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Plätze</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">€/Nacht</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Konfidenz</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => {
              const chip = TYP_CHIP[e.typ] || TYP_CHIP.sonstiges
              return (
                <tr key={e.id} className="border-b border-black/5 last:border-0 hover:bg-[#EEF6F7]">
                  <td className="max-w-md px-4 py-2.5 font-bold">{e.name}</td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className="px-2 py-0.5 text-[10px] font-black tracking-[0.12em]" style={{ backgroundColor: chip.bg, color: chip.fg }}>
                      {chip.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-black/60">{e.bezirk}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-bold tabular-nums">
                    {e.kapazitaet ? fmt(e.kapazitaet) : <span className="text-black/30">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums">
                    {e.kostenProNacht ? e.kostenProNacht.toLocaleString('de-DE') : <span className="text-black/30">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-black/60">
                    {e.konfidenz || '—'}{e.standortGenau ? '' : ' · Standort ~'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    <button
                      onClick={() => setEditing(e)}
                      className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline"
                      style={{ color: PETROL }}
                    >
                      Bearbeiten
                    </button>
                    <button
                      onClick={() => handleDelete(e.id)}
                      className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:text-red-700 hover:underline"
                    >
                      Löschen
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm font-bold text-black/30">Nichts gefunden.</p>
        )}
      </div>
    </Wrapper>
  )
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
}

/** Hält nur die Felder, die die Server-Funktionen kennen — verhindert, dass
 *  Timestamps oder abgeleitete Felder aus dem Loader zurückgeschrieben werden. */
function sanitize(form: any) {
  const num = (v: any) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v))
  return {
    ...(form.id ? { id: form.id } : {}),
    name: form.name,
    typ: form.typ,
    adresse: form.adresse || null,
    bezirk: form.bezirk,
    lat: Number(form.lat) || 52.52,
    lng: Number(form.lng) || 13.405,
    standortGenau: !!form.standortGenau,
    betreiber: form.betreiber || null,
    nutzendeBezirke: form.nutzendeBezirke || '[]',
    kapazitaet: num(form.kapazitaet),
    kostenProNacht: num(form.kostenProNacht),
    seit: form.seit || null,
    probleme: form.probleme || null,
    beschreibung: form.beschreibung || null,
    quellen: form.quellen || '[]',
    konfidenz: form.konfidenz || null,
    verifiziert: !!form.verifiziert,
  }
}

function jsonOk(value: string): boolean {
  if (!value) return true
  try {
    return Array.isArray(JSON.parse(value))
  } catch {
    return false
  }
}

function FacilityForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: any
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState(initial)
  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }))

  const quellenValid = jsonOk(form.quellen || '')
  const bezirkeValid = jsonOk(form.nutzendeBezirke || '')

  return (
    <div className="border-2 bg-white p-6 sm:p-8" style={{ borderColor: DEEP }}>
      <div className="h-1.5 w-24" style={{ backgroundColor: PETROL }} />
      <h2 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.4rem' }}>
        {form.id ? 'Einrichtung bearbeiten.' : 'Neue Einrichtung.'}
      </h2>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelCls}>Name</label>
          <input value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Beschreibung</label>
          <textarea
            value={form.beschreibung || ''}
            onChange={(e) => set('beschreibung', e.target.value)}
            rows={4}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Typ</label>
          <div className="flex flex-wrap gap-2">
            {TYPEN.map((t) => {
              const chip = TYP_CHIP[t]
              const active = form.typ === t
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('typ', t)}
                  className={`px-3 py-1.5 text-[11px] font-black tracking-[0.1em] transition-opacity ${active ? '' : 'opacity-30 hover:opacity-60'}`}
                  style={{ backgroundColor: chip.bg, color: chip.fg }}
                >
                  {TYP_LABELS[t].toUpperCase()}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <label className={labelCls}>Bezirk (Standort)</label>
          <select value={form.bezirk} onChange={(e) => set('bezirk', e.target.value)} className={inputCls}>
            {BEZIRKE.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div>
          <label className={labelCls}>Adresse</label>
          <input value={form.adresse || ''} onChange={(e) => set('adresse', e.target.value)} className={inputCls} placeholder="leer = nicht dokumentiert" />
        </div>
        <div>
          <label className={labelCls}>Betreiber</label>
          <input value={form.betreiber || ''} onChange={(e) => set('betreiber', e.target.value)} className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Kapazität (Plätze)</label>
          <input
            type="number"
            value={form.kapazitaet ?? ''}
            onChange={(e) => set('kapazitaet', e.target.value === '' ? null : parseInt(e.target.value))}
            className={inputCls}
            placeholder="leer = unbekannt"
          />
        </div>
        <div>
          <label className={labelCls}>Kosten pro Nacht (€ / Person)</label>
          <input
            type="number"
            step="0.01"
            value={form.kostenProNacht ?? ''}
            onChange={(e) => set('kostenProNacht', e.target.value === '' ? null : parseFloat(e.target.value))}
            className={inputCls}
            placeholder="leer = unbekannt"
          />
        </div>

        <div>
          <label className={labelCls}>Breitengrad (Lat)</label>
          <input type="number" step="0.0001" value={form.lat} onChange={(e) => set('lat', parseFloat(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Längengrad (Lng)</label>
          <input type="number" step="0.0001" value={form.lng} onChange={(e) => set('lng', parseFloat(e.target.value))} className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Konfidenz</label>
          <select value={form.konfidenz || ''} onChange={(e) => set('konfidenz', e.target.value)} className={inputCls}>
            {KONFIDENZ_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-6 pb-2">
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={!!form.standortGenau} onChange={(e) => set('standortGenau', e.target.checked)} />
            Standort genau
          </label>
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={!!form.verifiziert} onChange={(e) => set('verifiziert', e.target.checked)} />
            Verifiziert
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>In Nutzung seit (Freitext)</label>
          <textarea value={form.seit || ''} onChange={(e) => set('seit', e.target.value)} rows={2} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Dokumentierte Probleme (Freitext)</label>
          <textarea value={form.probleme || ''} onChange={(e) => set('probleme', e.target.value)} rows={3} className={inputCls} />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>
            Nutzende Bezirke (JSON-Array){' '}
            {!bezirkeValid && <span className="text-red-600">— kein gültiges JSON-Array!</span>}
          </label>
          <textarea
            value={form.nutzendeBezirke || ''}
            onChange={(e) => set('nutzendeBezirke', e.target.value)}
            rows={2}
            className={`${inputCls} font-mono text-xs ${bezirkeValid ? '' : 'border-red-500'}`}
            placeholder='["Pankow","Mitte"]'
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>
            Quellen (JSON){' '}
            {!quellenValid && <span className="text-red-600">— kein gültiges JSON-Array!</span>}
          </label>
          <textarea
            value={form.quellen || ''}
            onChange={(e) => set('quellen', e.target.value)}
            rows={3}
            className={`${inputCls} font-mono text-xs ${quellenValid ? '' : 'border-red-500'}`}
            placeholder='[{"titel":"Drucksache 19/…","url":"https://…"}]'
          />
        </div>
      </div>

      <div className="mt-8 flex gap-3">
        <button
          onClick={() => onSave(sanitize(form))}
          disabled={!form.name || !quellenValid || !bezirkeValid}
          className="rounded-full px-6 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: AMBER, color: DEEP }}
        >
          Speichern
        </button>
        <button
          onClick={onCancel}
          className="rounded-full border-2 px-6 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] transition-colors hover:bg-black/5"
          style={{ borderColor: DEEP, color: DEEP }}
        >
          Abbrechen
        </button>
      </div>
    </div>
  )
}
