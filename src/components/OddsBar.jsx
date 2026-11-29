const pct = (p) => `${Math.round(p * 100)}%`

function fmtSpread(n) {
  if (n == null) return null
  return n > 0 ? `+${n}` : `${n}`
}

/**
 * Probabilidad de ganar (sin vig) del consenso de casas de apuestas.
 * homeSpread negativo = el local es favorito.
 */
export default function OddsBar({ odds, home, away, homeFirst = false }) {
  const c = odds?.consensus
  if (!c || c.homeNoVigProb == null || c.awayNoVigProb == null) return null

  const draw = c.drawNoVigProb ?? 0
  const homeLabel = home?.team?.abbrev ?? 'Local'
  const awayLabel = away?.team?.abbrev ?? 'Visita'
  const books = c.providers?.join(', ')

  // El orden de la barra sigue el orden de las filas de la tarjeta.
  const homeSide = { id: 'home', label: homeLabel, p: c.homeNoVigProb }
  const awaySide = { id: 'away', label: awayLabel, p: c.awayNoVigProb }
  const drawSide = draw > 0 ? [{ id: 'draw', label: 'Empate', p: draw }] : []
  const sides = homeFirst ? [homeSide, ...drawSide, awaySide] : [awaySide, ...drawSide, homeSide]

  return (
    <div className="odds" title={books ? `Consenso: ${books}` : undefined}>
      <div
        className="odds-bar"
        role="img"
        aria-label={`Probabilidad: ${homeLabel} ${pct(c.homeNoVigProb)}, ${awayLabel} ${pct(c.awayNoVigProb)}${draw > 0 ? `, empate ${pct(draw)}` : ''}`}
      >
        {sides.map((side) => (
          <span key={side.id} className={`odds-seg odds-seg--${side.id}`} style={{ flexGrow: side.p }} />
        ))}
      </div>
      <div className="odds-legend">
        {sides.map((side) => (
          <span key={side.id}>
            {side.label} <strong>{pct(side.p)}</strong>
          </span>
        ))}
      </div>
      {(c.homeSpread != null || c.total != null) && (
        <div className="odds-lines">
          {c.homeSpread != null && (
            <span>
              Línea {homeLabel} {fmtSpread(c.homeSpread)}
            </span>
          )}
          {c.total != null && <span>O/U {c.total}</span>}
        </div>
      )}
    </div>
  )
}
