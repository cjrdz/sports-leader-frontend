import { useState } from 'react'
import { periodLabel } from '../../partido.js'

/** Jugadas de anotación y últimas jugadas (las más recientes arriba). */
export default function PlaysList({ plays, sport, league, home, away, rows }) {
  const scoring = plays?.scoring ?? []
  const recent = plays?.recent ?? []
  const [mode, setMode] = useState(scoring.length ? 'scoring' : 'recent')
  const list = [...(mode === 'scoring' ? scoring : recent)].reverse()

  // El marcador sigue el orden de la tarjeta (en fútbol, primero el local)
  const scoreOf = (c, p) => (c?.homeAway === 'home' ? p.homeScore : p.awayScore)
  const scoreLine = (p) =>
    `${rows[0]?.team?.abbrev ?? ''} ${scoreOf(rows[0], p)} – ${scoreOf(rows[1], p)} ${rows[1]?.team?.abbrev ?? ''}`

  const teamAbbr = (id) =>
    id === home?.team?.id ? home.team.abbrev : id === away?.team?.id ? away.team.abbrev : null

  return (
    <section className="detail-section">
      <div className="segmented" role="tablist" aria-label="Tipo de jugadas">
        <button role="tab" aria-selected={mode === 'scoring'} className={mode === 'scoring' ? 'is-active' : ''} onClick={() => setMode('scoring')} disabled={!scoring.length}>
          Anotaciones ({scoring.length})
        </button>
        <button role="tab" aria-selected={mode === 'recent'} className={mode === 'recent' ? 'is-active' : ''} onClick={() => setMode('recent')} disabled={!recent.length}>
          Últimas jugadas
        </button>
      </div>

      {!list.length ? (
        <p className="muted">Todavía no hay jugadas.</p>
      ) : (
        <ol className="plays">
          {list.map((p) => {
            const abbr = teamAbbr(p.teamId)
            return (
              <li key={p.id} className={p.scoringPlay ? 'is-scoring' : ''}>
                <span className="play-when">
                  {p.period ? periodLabel(sport, league, p.period - 1) : ''}
                  {p.clock ? ` · ${p.clock}` : ''}
                </span>
                <span className="play-text">
                  {abbr && <span className="play-team">{abbr}</span>}
                  {p.text}
                </span>
                {p.homeScore !== undefined && p.awayScore !== undefined && (
                  <span className="play-score">
                    {scoreLine(p)}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      )}
      <p className="muted small">El texto de las jugadas viene de ESPN, en inglés.</p>
    </section>
  )
}
