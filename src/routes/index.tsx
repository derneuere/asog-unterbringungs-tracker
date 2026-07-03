import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { getFacilities } from '../server/facilities'
import { getStats } from '../server/stats'
import { TYP_COLORS, TYP_LABELS } from '../lib/typen'
import {
  bezirkRanking,
  facilitySlug,
  fmt,
  fmtEuro,
  gewerblichSplit,
  kostenSeries,
  latestUntergebrachte,
  parseQuellen,
  totalKapazitaet,
  typBreakdown,
  untergebrachteSeries,
} from '../lib/design-data'
import BerlinSvgMap from '../components/BerlinSvgMap'
import AutLogo from '../components/AutLogo'
import { AMBER, DEEP, FONT_LINKS, INK, NIGHT, PETROL, SAND, TYP_CHIP, body, display } from '../lib/campaign'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'ASOG-Unterbringungs-Tracker Berlin — Hotels und Wohnheime der Bezirke im Überblick' },
      {
        name: 'description',
        content:
          'Welche Hotels, Hostels und Wohnheime nutzen die Berliner Bezirke für die ordnungsrechtliche Unterbringung wohnungsloser Menschen nach ASOG? Kapazitäten, Kosten und Quellen im Überblick.',
      },
    ],
    links: FONT_LINKS,
  }),
  loader: async () => {
    const [einrichtungen, stats] = await Promise.all([getFacilities(), getStats()])
    return { einrichtungen, stats }
  },
  component: StartPage,
})

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(target)
  useEffect(() => {
    let raf = 0
    let start: number | null = null
    const duration = 2000
    const step = (t: number) => {
      if (start === null) start = t
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return <>{fmt(val)}</>
}

function StartPage() {
  const { einrichtungen, stats } = Route.useLoaderData()

  const kapazitaet = totalKapazitaet(einrichtungen)
  const mitKapazitaet = einrichtungen.filter((e) => e.kapazitaet).length
  const split = useMemo(() => gewerblichSplit(einrichtungen), [einrichtungen])
  const typen = useMemo(() => typBreakdown(einrichtungen), [einrichtungen])
  const ranking = useMemo(() => bezirkRanking(einrichtungen), [einrichtungen])
  const maxRank = ranking[0]?.kapazitaet || 1
  const untergebracht = useMemo(() => latestUntergebrachte(stats), [stats])
  const serie = useMemo(() => untergebrachteSeries(stats), [stats])
  const kosten = useMemo(() => kostenSeries(stats), [stats])

  const wall = useMemo(
    () => [...einrichtungen].sort((a, b) => (b.kapazitaet || 0) - (a.kapazitaet || 0)),
    [einrichtungen],
  )

  const alleQuellen = useMemo(() => {
    const seen = new Map<string, { titel: string; url: string }>()
    einrichtungen.forEach((e) => {
      parseQuellen(e).forEach((q) => {
        if (q.url && !seen.has(q.url)) seen.set(q.url, q)
      })
    })
    return [...seen.values()]
  }, [einrichtungen])

  return (
    <div className="min-h-screen bg-white" style={body}>
      {/* Sticky nav */}
      <nav className="sticky top-0 z-[2000] border-b border-black/5 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center no-underline" title="ASOG-Unterbringungs-Tracker Berlin">
            <AutLogo />
          </a>
          <div className="flex items-center gap-6">
            <div className="hidden gap-6 text-[13px] font-bold uppercase tracking-[0.12em] sm:flex" style={{ color: INK }}>
              <a href="#zahlen" className="no-underline hover:text-[#177E89]">Zahlen</a>
              <a href="#bezirke" className="no-underline hover:text-[#177E89]">Bezirke</a>
              <a href="#karte" className="no-underline hover:text-[#177E89]">Karte</a>
              <a href="#einrichtungen" className="no-underline hover:text-[#177E89]">Einrichtungen</a>
              <a href="#statistik" className="no-underline hover:text-[#177E89]">Statistik</a>
            </div>
            <a
              href="#quellen"
              className="rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.1em] text-white no-underline transition-transform hover:scale-105"
              style={{ backgroundColor: PETROL }}
            >
              Quellen
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header
        id="top"
        className="relative flex min-h-[80vh] flex-col justify-center overflow-hidden px-5 sm:px-8"
        style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NIGHT} 55%, ${PETROL} 100%)` }}
      >
        <div className="mx-auto w-full max-w-6xl py-20">
          <div className="h-2 w-44 sm:w-64" style={{ backgroundColor: AMBER }} />
          <h1
            className="mt-6 max-w-4xl text-white"
            style={{ ...display, fontSize: 'clamp(2.4rem, 7.5vw, 5.6rem)', lineHeight: 1.02, letterSpacing: '-0.01em' }}
          >
            Wo Berlin wohnungslose Menschen unterbringt.
          </h1>
          <p className="mt-8 max-w-2xl text-lg font-medium leading-snug text-white/85 sm:text-xl">
            Die Bezirke belegen Hotels, Hostels, Pensionen und Wohnheime, um wohnungslose Menschen
            nach dem ASOG unterzubringen. Dieser Tracker dokumentiert die Einrichtungen —
            mit Kapazitäten, Kosten und Quellen.
          </p>
          <div className="mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
            {[
              { wert: fmt(einrichtungen.length), label: 'dokumentierte Einrichtungen' },
              { wert: fmt(kapazitaet), label: `dokumentierte Plätze (${mitKapazitaet} von ${einrichtungen.length} Einrichtungen)` },
              untergebracht
                ? { wert: fmt(untergebracht.wert), label: `untergebrachte wohnungslose Personen berlinweit (Stichtag 31.01.${untergebracht.jahr})` }
                : null,
            ]
              .filter(Boolean)
              .map((k) => (
                <div key={k!.label} className="border-t-2 pt-3" style={{ borderColor: AMBER }}>
                  <div className="tabular-nums text-white" style={{ ...display, fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', lineHeight: 1 }}>
                    {k!.wert}
                  </div>
                  <div className="mt-2 text-xs font-semibold leading-snug text-white/60">{k!.label}</div>
                </div>
              ))}
          </div>
        </div>
        <a
          href="#zahlen"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-3xl font-black text-white/80 no-underline"
          aria-label="Zu den Zahlen"
        >
          ↓
        </a>
      </header>

      {/* Zahlen */}
      <section id="zahlen" className="px-5 py-20 text-center sm:px-8" style={{ backgroundColor: DEEP }}>
        <p className="text-[13px] font-extrabold uppercase tracking-[0.35em] text-white/70">
          Dokumentierte Unterbringungsplätze
        </p>
        <div
          className="mt-4 tabular-nums text-white"
          style={{ ...display, fontSize: 'clamp(3.5rem, 14vw, 9rem)', lineHeight: 1 }}
        >
          <CountUp target={kapazitaet} />
        </div>
        <p className="mx-auto mt-4 max-w-md text-sm font-semibold text-white/50">
          in {fmt(einrichtungen.length)} Einrichtungen, die aus öffentlichen Quellen als
          ASOG-Unterkünfte belegt sind — kein vollständiges Verzeichnis
        </p>

        {/* Gewerblich vs. Heime */}
        <div className="mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="px-6 py-8" style={{ backgroundColor: AMBER, color: DEEP }}>
            <div style={{ ...display, fontSize: 'clamp(2.4rem, 5vw, 3.6rem)', lineHeight: 1 }}>{split.gewerblich.count}×</div>
            <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.2em]">Hotel · Hostel · Pension</div>
            <div className="mt-1 text-xs font-bold opacity-70">{fmt(split.gewerblich.kapazitaet)} dokumentierte Plätze</div>
          </div>
          <div className="px-6 py-8" style={{ backgroundColor: PETROL, color: '#fff' }}>
            <div style={{ ...display, fontSize: 'clamp(2.4rem, 5vw, 3.6rem)', lineHeight: 1 }}>{split.heime.count}×</div>
            <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.2em]">Wohnheim · Gemeinschaftsunterkunft</div>
            <div className="mt-1 text-xs font-bold opacity-70">{fmt(split.heime.kapazitaet)} dokumentierte Plätze</div>
          </div>
        </div>

        {/* Typen-Aufschlüsselung */}
        <div className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3">
          {typen.map((t) => (
            <div key={t.typ} className="flex items-center gap-2.5 border border-white/15 px-4 py-2">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: TYP_COLORS[t.typ] || TYP_COLORS.sonstiges }} />
              <span className="text-sm font-bold text-white">{TYP_LABELS[t.typ] || t.typ}</span>
              <span className="tabular-nums text-sm font-extrabold text-white/60">
                {t.count} · {fmt(t.kapazitaet)} Plätze
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Bezirks-Ranking */}
      <section id="bezirke" className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: PETROL }} />
          <h2 className="mt-5" style={{ ...display, color: INK, fontSize: 'clamp(2rem, 5.5vw, 3.6rem)', lineHeight: 1.05 }}>
            Einrichtungen nach Standort-Bezirk.
          </h2>
          <p className="mt-4 max-w-xl text-base font-medium text-black/70">
            Wo die dokumentierten Einrichtungen liegen — gemessen an den belegten Platzkapazitäten.
            Viele Einrichtungen werden von mehreren Bezirken belegt; maßgeblich ist hier der Standort.
          </p>

          <div className="mt-12">
            {ranking.map((r, i) => (
              <div key={r.bezirk} className="border-t py-5" style={{ borderColor: 'rgba(0,0,0,0.15)' }}>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span className="w-8 shrink-0 text-black/30" style={{ ...display, fontSize: '1.3rem' }}>{i + 1}</span>
                  <span className="w-56 shrink-0 sm:w-64" style={{ ...display, color: INK, fontSize: 'clamp(1.05rem, 2.5vw, 1.4rem)' }}>
                    {r.bezirk}
                  </span>
                  <div className="h-7 min-w-[2rem] flex-1">
                    <div
                      className="h-7"
                      style={{
                        width: `${Math.max(3, (r.kapazitaet / maxRank) * 100)}%`,
                        backgroundColor: PETROL,
                      }}
                    />
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 tabular-nums" style={{ ...display, backgroundColor: DEEP, color: SAND, fontSize: '1.1rem' }}>
                      {fmt(r.kapazitaet)} Plätze
                    </span>
                    <div className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-black/40">
                      {r.count} {r.count === 1 ? 'Einrichtung' : 'Einrichtungen'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="border-t" style={{ borderColor: 'rgba(0,0,0,0.15)' }} />
          </div>
          <p className="mt-4 text-xs font-semibold text-black/40">
            Plätze nur, soweit in Quellen beziffert — Einrichtungen ohne dokumentierte Kapazität zählen mit 0 Plätzen.
          </p>
        </div>
      </section>

      {/* Karte */}
      <section id="karte" className="px-5 py-20 sm:px-8" style={{ backgroundColor: NIGHT }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: AMBER }} />
          <h2 className="mt-5 text-white" style={{ ...display, fontSize: 'clamp(2rem, 5.5vw, 3.6rem)', lineHeight: 1.05 }}>
            Die Einrichtungen im Stadtgebiet.
          </h2>
          <p className="mt-4 max-w-xl text-base font-medium text-white/70">
            Jeder Punkt eine Einrichtung, Farbe nach Typ — Klick öffnet die Details.
            Einrichtungen ohne genaue Adresse sind näherungsweise verortet.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {typen.map((t) => (
              <span key={t.typ} className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-white/70">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: TYP_COLORS[t.typ] || TYP_COLORS.sonstiges }} />
                {TYP_LABELS[t.typ] || t.typ}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-8 max-w-4xl">
            <BerlinSvgMap
              punkte={einrichtungen.map((e) => {
                const chip = TYP_CHIP[e.typ] || TYP_CHIP.sonstiges
                return {
                  id: e.id,
                  lat: e.lat,
                  lng: e.lng,
                  title: e.name,
                  sub: `${chip.label}${e.kapazitaet ? ` · ${fmt(e.kapazitaet)} Plätze` : ''}${e.standortGenau ? '' : ' · Standort approximiert'}`,
                  href: `/einrichtung/${facilitySlug(e)}`,
                  color: TYP_COLORS[e.typ] || TYP_COLORS.sonstiges,
                }
              })}
            />
          </div>
        </div>
      </section>

      {/* Einrichtungs-Wand */}
      <section id="einrichtungen" className="px-5 py-20 sm:px-8" style={{ backgroundColor: DEEP }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: AMBER }} />
          <h2 className="mt-5 text-white" style={{ ...display, fontSize: 'clamp(2rem, 5.5vw, 3.6rem)', lineHeight: 1.05 }}>
            {fmt(einrichtungen.length)} Einrichtungen im Detail.
          </h2>
          <p className="mt-4 max-w-xl text-base font-medium text-white/60">
            Sortiert nach dokumentierter Kapazität. Alle Angaben mit Quellen auf den Detailseiten.
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wall.map((e) => {
              const chip = TYP_CHIP[e.typ] || TYP_CHIP.sonstiges
              return (
                <Link
                  key={e.id}
                  to="/einrichtung/$slug"
                  params={{ slug: facilitySlug(e) }}
                  className="group flex flex-col border border-white/10 p-6 no-underline transition-transform duration-150 hover:scale-[1.02]"
                  style={{ backgroundColor: NIGHT }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 text-[11px] font-black tracking-[0.15em]" style={{ backgroundColor: chip.bg, color: chip.fg }}>
                      {chip.label}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-white/40">{e.bezirk}</span>
                  </div>
                  <h3 className="mt-4 leading-tight text-white" style={{ ...display, fontSize: '1.05rem' }}>
                    {e.name}
                  </h3>
                  <div className="mt-auto flex items-end justify-between pt-6">
                    <div>
                      {e.kapazitaet ? (
                        <>
                          <div className="tabular-nums text-white" style={{ ...display, fontSize: '1.8rem', lineHeight: 1 }}>
                            {fmt(e.kapazitaet)}
                          </div>
                          <div className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/40">Plätze</div>
                        </>
                      ) : (
                        <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/30">Kapazität nicht dokumentiert</div>
                      )}
                      {e.kostenProNacht ? (
                        <div className="mt-2 text-[11px] font-bold tabular-nums" style={{ color: AMBER }}>
                          ab {e.kostenProNacht.toLocaleString('de-DE')} € / Nacht u. Person
                        </div>
                      ) : null}
                    </div>
                    <span className="text-2xl font-black transition-transform group-hover:translate-x-1" style={{ color: AMBER }} aria-hidden>
                      →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section id="statistik" className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: PETROL }} />
          <h2 className="mt-5" style={{ ...display, color: INK, fontSize: 'clamp(2rem, 5.5vw, 3.6rem)', lineHeight: 1.05 }}>
            Die Entwicklung in Zahlen.
          </h2>

          {serie.length > 1 && (
            <div className="mt-12 max-w-4xl">
              <p className="text-[13px] font-extrabold uppercase tracking-[0.3em] text-black/60">
                Untergebrachte wohnungslose Personen in Berlin (Stichtag 31.01.)
              </p>
              {(() => {
                const max = Math.max(...serie.map((y) => y.wert)) || 1
                return (
                  <div className="mt-8 flex items-end gap-3 sm:gap-6">
                    {serie.map((y) => (
                      <div key={y.jahr} className="flex flex-1 flex-col items-center gap-2">
                        <span className="tabular-nums text-sm font-extrabold" style={{ color: DEEP }}>
                          {fmt(y.wert)}
                        </span>
                        <div className="flex h-44 w-full items-end justify-center">
                          <div className="w-full max-w-[90px]" style={{ height: `${(y.wert / max) * 100}%`, backgroundColor: PETROL }} />
                        </div>
                        <span className="text-xs font-extrabold tabular-nums text-black/50">{y.jahr}</span>
                      </div>
                    ))}
                  </div>
                )
              })()}
              <p className="mt-3 max-w-2xl text-[11px] font-semibold text-black/40">
                Quelle: Amt für Statistik Berlin-Brandenburg, Zeitreihe „Untergebrachte wohnungslose Personen".
                Umfasst alle Unterbringungsformen (ASOG und Leistungsrecht).
              </p>
            </div>
          )}

          {kosten.length > 0 && (
            <div className="mt-16 max-w-4xl">
              <p className="text-[13px] font-extrabold uppercase tracking-[0.3em] text-black/60">
                Kosten der Unterbringung (Land Berlin)
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {kosten.map((k) => (
                  <div key={`${k.kennzahl}-${k.jahr}`} className="border-l-4 py-2 pl-4" style={{ borderColor: AMBER }}>
                    <div className="tabular-nums" style={{ ...display, color: INK, fontSize: '1.6rem', lineHeight: 1 }}>
                      {fmtEuro(k.wert)}
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-black/50">
                      {k.jahr} · {k.kennzahl === 'kosten_asog_unterbringung_euro' ? 'ASOG-Unterbringung' : 'Unterbringung wohnungsloser Menschen gesamt'}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 max-w-2xl text-[11px] font-semibold text-black/40">
                Werte aus Senatsantworten auf Schriftliche Anfragen und Haushaltsunterlagen; die Reihen
                2015–2017 (nur ASOG) und ab 2023 (Gesamtkosten) sind methodisch nicht direkt vergleichbar.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Quellen & Methodik */}
      <footer id="quellen" className="px-5 py-24 sm:px-8" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NIGHT} 100%)` }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: AMBER }} />
          <h2 className="mt-6 max-w-3xl text-white" style={{ ...display, fontSize: 'clamp(1.8rem, 5vw, 3.2rem)', lineHeight: 1.05 }}>
            Transparenz über ein System, das meist unsichtbar bleibt.
          </h2>
          <p className="mt-6 max-w-2xl text-sm font-medium leading-relaxed text-white/60">
            Die ordnungsrechtliche Unterbringung nach ASOG ist eine Pflichtaufgabe der Bezirke.
            Ein öffentliches Verzeichnis der belegten Hotels und Wohnheime existiert nicht.
            Dieser Tracker sammelt, was aus Drucksachen, Senatsantworten auf Schriftliche Anfragen
            und Presseberichten belegt ist — als Arbeitsgrundlage für Ausschussarbeit und
            öffentliche Debatte, nicht als Pranger. Es geht um Kosten, Kapazitäten und Steuerung,
            nicht um die untergebrachten Menschen.
          </p>

          <div className="mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
            <div className="border-t-2 pt-4" style={{ borderColor: PETROL }}>
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Belegte Angaben</h3>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
                Kapazitäten, Kosten und Betreiber stammen aus parlamentarischen Drucksachen und
                Presseberichten — jede Angabe ist auf der Detailseite mit Quelle verlinkt.
              </p>
            </div>
            <div className="border-t-2 pt-4" style={{ borderColor: PETROL }}>
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Kein vollständiges Bild</h3>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
                Berlin-weit gibt es hunderte Unterbringungseinrichtungen. Erfasst ist nur, was
                öffentlich dokumentiert ist. Einrichtungen ohne genaue Adresse sind auf der Karte
                näherungsweise verortet und entsprechend gekennzeichnet.
              </p>
            </div>
            <div className="border-t-2 pt-4" style={{ borderColor: PETROL }}>
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Amtliche Statistik</h3>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
                Zeitreihen zu untergebrachten Personen: Amt für Statistik Berlin-Brandenburg.
                Kosten- und Platzzahlen: Senatsantworten auf Schriftliche Anfragen des
                Abgeordnetenhauses.
              </p>
            </div>
          </div>

          {alleQuellen.length > 0 && (
            <details className="mt-12 max-w-4xl">
              <summary className="cursor-pointer text-sm font-extrabold uppercase tracking-[0.15em] text-white/70 hover:text-white">
                Alle {alleQuellen.length} Quellen anzeigen
              </summary>
              <ul className="mt-5 space-y-2.5">
                {alleQuellen.map((q) => (
                  <li key={q.url} className="text-xs leading-relaxed">
                    <a href={q.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-white/60 underline decoration-white/20 hover:text-white">
                      {q.titel || q.url}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <p className="mt-14 text-xs font-semibold text-white/30">
            ASOG-Unterbringungs-Tracker Berlin · Stand der Recherche: 2025/2026 · Alle Angaben ohne Gewähr, Korrekturen willkommen.
          </p>
        </div>
      </footer>

      <style>{`html { scroll-behavior: smooth; }`}</style>
    </div>
  )
}
