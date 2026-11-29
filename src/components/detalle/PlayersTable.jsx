import { useState } from 'react'

const CATEGORY = {
  passing: 'Pases',
  rushing: 'Carreras',
  receiving: 'Recepciones',
  fumbles: 'Balones sueltos',
  defensive: 'Defensa',
  interceptions: 'Intercepciones',
  kickReturns: 'Devoluciones de patada',
  puntReturns: 'Devoluciones de despeje',
  kicking: 'Pateo',
  punting: 'Despejes',
  batting: 'Bateo',
  pitching: 'Pitcheo',
  forwards: 'Delanteros',
  defenses: 'Defensas',
  goalies: 'Porteros',
  skaters: 'Jugadores',
}

const hasStats = (a) => a.stats && Object.values(a.stats).some((v) => v !== '' && v != null)

function CategoryTable({ category }) {
  const athletes = category.athletes ?? []
  const played = athletes.filter(hasStats)
  const bench = athletes.filter((a) => !hasStats(a))
  const columns = Object.keys(category.totals ?? played[0]?.stats ?? {})
  if (!played.length || !columns.length) return null

  return (
    <div className="players-block">
      {category.name && <h4>{CATEGORY[category.name] ?? category.name}</h4>}
      <div className="table-scroll">
        <table className="players">
          <thead>
            <tr>
              <th className="sticky-col">Jugador</th>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {played.map((a) => (
              <tr key={a.id}>
                <th scope="row" className="sticky-col">
                  {a.jersey ? <span className="jersey">{a.jersey}</span> : null}
                  {a.name}
                </th>
                {columns.map((c) => (
                  <td key={c}>{a.stats[c] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
          {category.totals && (
            <tfoot>
              <tr>
                <th scope="row" className="sticky-col">
                  Total
                </th>
                {columns.map((c) => (
                  <td key={c}>{category.totals[c] ?? ''}</td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {bench.length > 0 && (
        <p className="muted small bench">No jugaron: {bench.map((a) => a.name).join(', ')}</p>
      )}
    </div>
  )
}

/** Estadísticas individuales, un equipo a la vez. */
export default function PlayersTable({ players, rows }) {
  const ordered = rows.map((c) => players.find((p) => p.team?.id === c.team?.id)).filter(Boolean)
  const list = ordered.length ? ordered : players
  const [teamId, setTeamId] = useState(list[0]?.team?.id)
  const current = list.find((p) => p.team?.id === teamId) ?? list[0]
  if (!current) return null

  return (
    <section className="detail-section">
      <div className="segmented" role="tablist" aria-label="Equipo">
        {list.map((p) => (
          <button
            key={p.team?.id}
            role="tab"
            aria-selected={p === current}
            className={p === current ? 'is-active' : ''}
            onClick={() => setTeamId(p.team?.id)}
          >
            {p.team?.displayName}
          </button>
        ))}
      </div>
      {(current.categories ?? []).map((cat, i) => (
        <CategoryTable key={cat.name || i} category={cat} />
      ))}
    </section>
  )
}
