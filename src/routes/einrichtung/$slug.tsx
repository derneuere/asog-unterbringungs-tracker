import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { getFacilities } from '../../server/facilities'
import { TYP_COLORS, TYP_LABELS } from '../../lib/typen'
import {
  facilitySlug,
  fmt,
  idFromSlug,
  parseNutzendeBezirke,
  parseQuellen,
} from '../../lib/design-data'
import FacilityMap from '../../components/Map'
import AutLogo from '../../components/AutLogo'
import { AMBER, DEEP, FONT_LINKS, INK, NIGHT, PETROL, SAND, TYP_CHIP, body, display } from '../../lib/campaign'

export const Route = createFileRoute('/einrichtung/$slug')({
  loader: async ({ params }) => {
    const id = idFromSlug(params.slug)
    const einrichtungen = await getFacilities()
    const facility = einrichtungen.find((e) => e.id === id)
    if (!facility) throw notFound()
    return { facility }
  },
  head: ({ loaderData }) => {
    const e = loaderData?.facility
    const title = e ? `${e.name} — ASOG-Unterbringungs-Tracker Berlin` : 'Einrichtung — ASOG-Unterbringungs-Tracker Berlin'
    const desc = e
      ? `${TYP_LABELS[e.typ] || e.typ} in ${e.bezirk}${e.kapazitaet ? `, ${fmt(e.kapazitaet)} Plätze` : ''}: ${(e.beschreibung || e.name).slice(0, 150)}`
      : 'Einrichtungs-Details im ASOG-Unterbringungs-Tracker Berlin.'
    return {
      meta: [
        { title },
        { name: 'description', content: desc },
        { property: 'og:title', content: title },
        { property: 'og:description', content: desc },
        { property: 'og:type', content: 'article' },
      ],
      links: FONT_LINKS,
    }
  },
  notFoundComponent: FacilityNotFound,
  component: FacilityDetailPage,
})

function FacilityNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center" style={{ backgroundColor: DEEP, ...body }}>
      <div className="h-2 w-44" style={{ backgroundColor: AMBER }} />
      <h1 className="mt-6 text-white" style={{ ...display, fontSize: 'clamp(2rem, 6vw, 3.6rem)' }}>
        Einrichtung nicht gefunden.
      </h1>
      <p className="mt-4 max-w-md text-sm font-semibold text-white/60">
        Dieser Eintrag existiert nicht oder wurde entfernt.
      </p>
      <Link
        to="/"
        hash="einrichtungen"
        className="mt-8 rounded-full px-6 py-3 text-sm font-extrabold uppercase tracking-[0.15em] text-white no-underline"
        style={{ backgroundColor: PETROL }}
      >
        Alle Einrichtungen
      </Link>
    </div>
  )
}

function FacilityDetailPage() {
  const { facility: e } = Route.useLoaderData()

  const chip = TYP_CHIP[e.typ] || TYP_CHIP.sonstiges
  const quellen = parseQuellen(e)
  const bezirke = parseNutzendeBezirke(e)
  const standortHinweis = !e.standortGenau || e.konfidenz === 'niedrig'

  return (
    <div className="min-h-screen bg-white" style={body}>
      {/* Nav */}
      <nav className="sticky top-0 z-[2000] border-b border-black/5 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center no-underline" title="Zur Startseite">
            <AutLogo height={32} />
          </Link>
          <Link
            to="/"
            hash="einrichtungen"
            className="rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.1em] text-white no-underline transition-transform hover:scale-105"
            style={{ backgroundColor: PETROL }}
          >
            Alle Einrichtungen
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="px-5 py-16 sm:px-8" style={{ backgroundColor: DEEP }}>
        <div className="mx-auto max-w-5xl">
          <div className="h-2 w-44" style={{ backgroundColor: AMBER }} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="px-3 py-1.5 text-xs font-black tracking-[0.15em]" style={{ backgroundColor: chip.bg, color: chip.fg }}>
              {chip.label}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/50">
              {e.bezirk}
              {e.adresse ? ` · ${e.adresse}` : ' · Adresse nicht öffentlich dokumentiert'}
            </span>
          </div>
          <h1 className="mt-5 max-w-3xl text-white" style={{ ...display, fontSize: 'clamp(1.7rem, 4.5vw, 3rem)', lineHeight: 1.08 }}>
            {e.name}
          </h1>

          <div className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
            {e.kapazitaet ? (
              <div>
                <div className="tabular-nums text-white" style={{ ...display, fontSize: 'clamp(2.2rem, 6vw, 4rem)', lineHeight: 1 }}>
                  {fmt(e.kapazitaet)}
                </div>
                <div className="mt-2 text-xs font-extrabold uppercase tracking-[0.3em] text-white/50">dokumentierte Plätze</div>
              </div>
            ) : (
              <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-white/40">Kapazität nicht aktenkundig</p>
            )}
            {e.kostenProNacht ? (
              <div>
                <div className="tabular-nums" style={{ ...display, color: AMBER, fontSize: 'clamp(2.2rem, 6vw, 4rem)', lineHeight: 1 }}>
                  {e.kostenProNacht.toLocaleString('de-DE')} €
                </div>
                <div className="mt-2 text-xs font-extrabold uppercase tracking-[0.3em] text-white/50">pro Person und Nacht (dokumentiert)</div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Inhalt */}
      <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Linke Spalte */}
          <div className="space-y-12 lg:col-span-2">
            {e.beschreibung && (
              <section>
                <h2 style={{ ...display, color: INK, fontSize: '1.5rem' }}>Die Einrichtung.</h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-black/80">{e.beschreibung}</p>
              </section>
            )}

            {e.probleme && (
              <section>
                <h2 style={{ ...display, color: INK, fontSize: '1.5rem' }}>Dokumentierte Probleme.</h2>
                <div className="mt-4 border-l-4 p-5" style={{ borderColor: AMBER, backgroundColor: '#FBF7EE' }}>
                  <p className="text-sm font-medium leading-relaxed text-black/75">{e.probleme}</p>
                </div>
              </section>
            )}

            <section>
              <h2 style={{ ...display, color: INK, fontSize: '1.5rem' }}>Quellen & Belege.</h2>
              <p className="mt-3 text-sm font-medium leading-relaxed text-black/60">
                Alle Angaben stammen aus öffentlichen Quellen — parlamentarischen Drucksachen,
                Registerauskünften und Presseberichten.
              </p>
              <ul className="mt-5 space-y-3">
                {quellen.map((q, i) => (
                  <li key={i}>
                    <a
                      href={q.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b-2 pb-0.5 text-sm font-bold text-black no-underline hover:opacity-70"
                      style={{ borderColor: PETROL }}
                    >
                      {q.titel || q.url} ↗
                    </a>
                  </li>
                ))}
                {quellen.length === 0 && (
                  <li className="text-sm font-semibold text-black/40">Für diesen Eintrag sind noch keine Links hinterlegt.</li>
                )}
              </ul>

              <div className="mt-8 border-l-4 p-5" style={{ borderColor: PETROL, backgroundColor: '#EEF6F7' }}>
                <h3 className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: DEEP }}>
                  Verlässlichkeit der Angaben
                </h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-black/70">
                  Konfidenz der Recherche: <strong>{e.konfidenz || 'nicht bewertet'}</strong>
                  {e.verifiziert ? ' · Angaben gegen mehrere Quellen geprüft.' : ''}
                </p>
                {standortHinweis && (
                  <p className="mt-2 text-sm font-medium leading-relaxed text-black/70">
                    {e.adresse
                      ? 'Die Quellenlage zu diesem Eintrag ist eingeschränkt; einzelne Angaben können unvollständig oder überholt sein.'
                      : 'Für diese Einrichtung ist keine genaue Adresse öffentlich dokumentiert — der Kartenstandort ist approximiert.'}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Rechte Spalte */}
          <aside className="space-y-5">
            <div className="p-6" style={{ backgroundColor: DEEP }}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] text-white/50">Eckdaten</h3>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Typ</dt>
                  <dd className="mt-0.5 flex items-center gap-2 text-sm font-bold text-white">
                    <span className="h-3 w-3 rounded-full ring-2 ring-white/20" style={{ backgroundColor: TYP_COLORS[e.typ] || TYP_COLORS.sonstiges }} />
                    {TYP_LABELS[e.typ] || e.typ}
                  </dd>
                </div>
                {e.betreiber && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Betreiber (laut Quellen)</dt>
                    <dd className="mt-0.5 text-sm font-semibold leading-relaxed text-white">{e.betreiber}</dd>
                  </div>
                )}
                {e.kapazitaet ? (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Kapazität</dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{fmt(e.kapazitaet)} Plätze</dd>
                  </div>
                ) : null}
                {e.kostenProNacht ? (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Kosten pro Nacht</dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{e.kostenProNacht.toLocaleString('de-DE')} € pro Person</dd>
                  </div>
                ) : null}
                {e.seit && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">In Nutzung seit</dt>
                    <dd className="mt-0.5 text-sm font-medium leading-relaxed text-white/90">{e.seit}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="p-6" style={{ backgroundColor: NIGHT }}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] text-white/50">Nutzende Bezirke</h3>
              {bezirke.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {bezirke.map((b) => (
                    <li key={b} className="flex items-center gap-2.5 text-sm font-bold text-white">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: AMBER }} />
                      {b}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm font-medium text-white/50">Nicht dokumentiert, welche Bezirke belegen.</p>
              )}
              <p className="mt-4 text-[11px] font-semibold leading-relaxed text-white/40">
                Standort-Bezirk: {e.bezirk}. Bezirke belegen auch Einrichtungen außerhalb des eigenen Gebiets.
              </p>
            </div>
          </aside>
        </div>

        {/* Karte */}
        <section className="mt-14">
          <h2 style={{ ...display, color: INK, fontSize: '1.5rem' }}>Der Standort.</h2>
          {standortHinweis && !e.adresse && (
            <p className="mt-2 text-sm font-semibold" style={{ color: '#9A6A1B' }}>
              Hinweis: Für diese Einrichtung ist keine genaue Adresse dokumentiert — der markierte Standort ist eine Näherung.
            </p>
          )}
          {!e.standortGenau && e.adresse && (
            <p className="mt-2 text-sm font-semibold" style={{ color: '#9A6A1B' }}>
              Hinweis: Der markierte Standort ist näherungsweise verortet.
            </p>
          )}
          <div className="mt-5 h-[420px] overflow-hidden border-2" style={{ borderColor: DEEP }}>
            <FacilityMap lat={e.lat} lng={e.lng} name={e.name} typ={e.typ} standortGenau={e.standortGenau} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="px-5 py-14 text-center sm:px-8" style={{ backgroundColor: DEEP }}>
        <p className="text-sm font-semibold text-white/50">
          Eine Einrichtung von vielen. Der ganze Überblick:
        </p>
        <Link
          to="/"
          hash="einrichtungen"
          className="mt-5 inline-block rounded-full px-8 py-3 text-sm font-extrabold uppercase tracking-[0.15em] no-underline transition-transform hover:scale-105"
          style={{ backgroundColor: AMBER, color: DEEP }}
        >
          Zurück zur Übersicht
        </Link>
        <p className="mt-8 text-xs font-semibold text-white/30">
          Permalink: /einrichtung/{facilitySlug(e)}
        </p>
      </footer>
    </div>
  )
}
