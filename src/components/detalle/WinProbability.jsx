/**
 * Probabilidad de victoria jugada por jugada (ESPN).
 * `homeWinPercentage` viene de 0 a 1 desde el punto de vista del local.
 */
export default function WinProbability({ winProbability, home, away, rows, isLive }) {
  const samples = (winProbability?.samples ?? []).filter((s) => typeof s.homeWinPercentage === 'number')
  if (samples.length < 2) return null

  const last = samples.at(-1).homeWinPercentage
  const homeAbbr = home?.team?.abbrev ?? 'Local'
  const awayAbbr = away?.team?.abbrev ?? 'Visita'

  // Mismo orden que el encabezado del detalle
  const pct = (p) => `${Math.round(p * 100)}%`
  const homeSide = { id: 'home', label: homeAbbr, p: last }
  const awaySide = { id: 'away', label: awayAbbr, p: 1 - last }
  const sides = rows?.[0]?.homeAway === 'home' ? [homeSide, awaySide] : [awaySide, homeSide]

  // Gráfica: arriba = gana el local, abajo = gana la visita
  const W = 300
  const H = 80
  const points = samples
    .map((s, i) => `${((i / (samples.length - 1)) * W).toFixed(1)},${((1 - s.homeWinPercentage) * H).toFixed(1)}`)
    .join(' ')

  return (
    <section className="detail-section">
      <div className="section-head">
        <h3>{isLive ? 'Probabilidad de ganar ahora' : 'Cómo cambió la probabilidad'}</h3>
      </div>

      <div className="odds-bar odds-bar--big" role="img" aria-label={sides.map((x) => `${x.label} ${pct(x.p)}`).join(', ')}>
        {sides.map((x) => (
          <span key={x.id} className={`odds-seg odds-seg--${x.id}`} style={{ flexGrow: x.p }} />
        ))}
      </div>
      <div className="odds-legend">
        {sides.map((x) => (
          <span key={x.id}>
            {x.label} <strong>{pct(x.p)}</strong>
          </span>
        ))}
      </div>

      <svg className="wp-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="wp-mid" />
        <polyline points={points} className="wp-line" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="wp-axis muted small">
        <span>Inicio</span>
        <span>
          ↑ {homeAbbr} · ↓ {awayAbbr}
        </span>
        <span>{isLive ? 'Ahora' : 'Final'}</span>
      </div>
    </section>
  )
}
