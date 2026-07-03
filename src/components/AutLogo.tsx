// Logo des ASOG-Unterbringungs-Trackers: schlichtes Haus mit Tür und
// belegten/freien Platz-Quadraten, daneben das Kürzel „AUT".
import { DEEP, PETROL, AMBER } from '../lib/campaign'

const display = { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 } as const

const COLS = [9, 18, 27]
const ROWS = [17, 26]
const BELEGT = new Set(['0-0', '1-0', '2-0', '0-1', '1-1'])

export default function AutLogo({ height = 32, dark = false }: { height?: number; dark?: boolean }) {
  const vb = { w: 150, h: 44 }
  const textColor = dark ? '#EAE6DC' : DEEP
  return (
    <svg
      height={height}
      width={height * (vb.w / vb.h)}
      viewBox={`0 0 ${vb.w} ${vb.h}`}
      role="img"
      aria-label="ASOG-Unterbringungs-Tracker Berlin"
    >
      <title>ASOG-Unterbringungs-Tracker Berlin</title>
      {/* Haus */}
      <path d="M2 14 L22 2 L42 14 L42 42 L2 42 Z" fill={PETROL} />
      {/* Platz-Raster: belegt (Ocker) vs. frei */}
      {COLS.map((cx, ci) =>
        ROWS.map((ry, ri) => (
          <rect
            key={`${ci}-${ri}`}
            x={cx}
            y={ry}
            width="7"
            height="6"
            fill={BELEGT.has(`${ci}-${ri}`) ? AMBER : 'rgba(255,255,255,0.35)'}
          />
        )),
      )}
      {/* Tür */}
      <rect x="18" y="34" width="8" height="8" fill={DEEP} />
      <text x="52" y="34" fontSize="30" textLength="92" lengthAdjust="spacingAndGlyphs" fill={textColor} style={display}>
        AUT
      </text>
    </svg>
  )
}
