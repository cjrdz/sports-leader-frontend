import { useState } from 'react'
import { teamLogoUrl } from '../../leagues.js'
import TeamLogo from '../TeamLogo.jsx'

// Columnas por deporte. `keys` son los nombres de stat que manda el servidor
// (el primero que exista); una columna sin datos en ningún equipo no se muestra.
const COLUMNS = {
  soccer: [
    { label: 'PJ', title: 'Partidos jugados', keys: ['gamesPlayed'] },
    { label: 'G', title: 'Ganados', keys: ['wins'] },
    { label: 'E', title: 'Empatados', keys: ['ties'] },
    { label: 'P', title: 'Perdidos', keys: ['losses'] },
    { label: 'GF', title: 'Goles a favor', keys: ['pointsFor'] },
    { label: 'GC', title: 'Goles en contra', keys: ['pointsAgainst'] },
    { label: 'DG', title: 'Diferencia de gol', keys: ['pointDifferential'] },
    { label: 'Pts', title: 'Puntos', keys: ['points'], strong: true },
  ],
  basketball: [
    { label: 'G', title: 'Ganados', keys: ['wins'] },
    { label: 'P', title: 'Perdidos', keys: ['losses'] },
    { label: '%', title: 'Porcentaje de victorias', keys: ['winPercent'], strong: true },
    { label: 'JD', title: 'Juegos de diferencia con el líder', keys: ['gamesBehind'] },
    { label: 'Local', title: 'Récord de local', keys: ['Home'] },
    { label: 'Visita', title: 'Récord de visitante', keys: ['Road'] },
    { label: 'Últ. 10', title: 'Últimos 10 partidos', keys: ['Last Ten Games'] },
    { label: 'Racha', title: 'Racha actual', keys: ['streak'], streak: true },
  ],
  football: [
    { label: 'G', title: 'Ganados', keys: ['wins'] },
    { label: 'P', title: 'Perdidos', keys: ['losses'] },
    { label: 'E', title: 'Empatados', keys: ['ties'] },
    { label: '%', title: 'Porcentaje de victorias', keys: ['winPercent'], strong: true },
    { label: 'PF', title: 'Puntos a favor', keys: ['pointsFor'] },
    { label: 'PC', title: 'Puntos en contra', keys: ['pointsAgainst'] },
    { label: 'Dif', title: 'Diferencia de puntos', keys: ['pointDifferential'] },
    { label: 'Racha', title: 'Racha actual', keys: ['streak'], streak: true },
  ],
  baseball: [
    { label: 'G', title: 'Ganados', keys: ['wins'] },
    { label: 'P', title: 'Perdidos', keys: ['losses'] },
    { label: '%', title: 'Porcentaje de victorias', keys: ['winPercent'], strong: true },
    { label: 'JD', title: 'Juegos de diferencia con el líder', keys: ['gamesBehind'] },
    { label: 'Local', title: 'Récord de local', keys: ['Home'] },
    { label: 'Visita', title: 'Récord de visitante', keys: ['Road'] },
    { label: 'Últ. 10', title: 'Últimos 10 partidos', keys: ['Last Ten Games'] },
    { label: 'Racha', title: 'Racha actual', keys: ['streak'], streak: true },
  ],
  hockey: [
    { label: 'PJ', title: 'Partidos jugados', keys: ['gamesPlayed'] },
    { label: 'G', title: 'Ganados', keys: ['wins'] },
    { label: 'P', title: 'Perdidos', keys: ['losses'] },
    { label: 'PT', title: 'Perdidos en tiempo extra', keys: ['otLosses', 'OTLosses'] },
    { label: 'Pts', title: 'Puntos', keys: ['points'], strong: true },
    { label: 'GF', title: 'Goles a favor', keys: ['pointsFor'] },
    { label: 'GC', title: 'Goles en contra', keys: ['pointsAgainst'] },
    { label: 'Dif', title: 'Diferencia de goles', keys: ['pointDifferential'] },
    { label: 'Racha', title: 'Racha actual', keys: ['streak'], streak: true },
  ],
  racing: [
    { label: 'Pts', title: 'Puntos del campeonato', keys: ['championshipPts', 'points'], strong: true },
    { label: 'Dif', title: 'Puntos de diferencia con el líder', keys: ['gap'] },
  ],
}

const GROUP_NAMES = {
  'Eastern Conference': 'Conferencia Este',
  'Western Conference': 'Conferencia Oeste',
  'American Football Conference': 'AFC',
  'National Football Conference': 'NFC',
  'American League': 'Liga Americana',
  'National League': 'Liga Nacional',
  'League Phase': 'Fase de liga',
  'Driver Standings': 'Pilotos',
  'Constructor Standings': 'Constructores',
}

function groupName(name) {
  if (GROUP_NAMES[name]) return GROUP_NAMES[name]
  const m = name?.match(/^Group (\w+)$/)
  return m ? `Grupo ${m[1]}` : name
}

const empty = (v) => v == null || v === '' || v === ' ' || v === '-'
const num = (v) => (empty(v) ? null : parseFloat(String(v).replace(/^\+/, '')))

function statOf(entry, col) {
  for (const k of col.keys) if (!empty(entry.stats?.[k])) return entry.stats[k]
  return null
}

// "W3" → "G3", "L2" → "P2", "T1" → "E1"
function streakText(v) {
  const m = String(v).match(/^([WLT])(\d+)$/)
  return m ? `${{ W: 'G', L: 'P', T: 'E' }[m[1]]}${m[2]}` : v
}

// El servidor no siempre manda los equipos ordenados: se ordena por posición,
// luego por siembra de playoffs (salvo béisbol, donde la siembra es por
// división) y si no hay ninguna, por porcentaje de victorias.
function sortEntries(entries, sport) {
  const key = (e) => num(e.stats?.rank) || (sport !== 'baseball' && num(e.stats?.playoffSeed)) || null
  return [...entries].sort((a, b) => {
    const ka = key(a)
    const kb = key(b)
    if (ka != null && kb != null && ka !== kb) return ka - kb
    const pa = num(a.stats?.winPercent) ?? -1
    const pb = num(b.stats?.winPercent) ?? -1
    if (pa !== pb) return pb - pa
    return (num(b.stats?.wins) ?? 0) - (num(a.stats?.wins) ?? 0)
  })
}

function StandingsTable({ group, sport, league, showTitle, zones }) {
  const entries = sortEntries(group.entries, sport)
  const columns = (COLUMNS[sport] ?? COLUMNS.basketball).filter((c) => entries.some((e) => statOf(e, c) != null))
  const drivers = entries.some((e) => e.athlete)
  const nameHeader = drivers ? 'Piloto' : sport === 'racing' ? 'Escudería' : 'Equipo'

  return (
    <div className="standings-block">
      {showTitle && <h4>{groupName(group.conference)}</h4>}
      <div className="table-scroll">
        <table className="players standings">
          <thead>
            <tr>
              <th className="pos">#</th>
              <th className="sticky-col">{nameHeader}</th>
              {columns.map((c) => (
                <th key={c.label} title={c.title}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((e, i) => (
              <tr
                key={e.team.id || e.team.name}
                className={zones?.[e.team.id] ? `zone zone--${zones[e.team.id].category}` : undefined}
                title={zones?.[e.team.id]?.label}
                style={zones?.[e.team.id]?.category === 'other' && zones[e.team.id].color ? { '--zone': zones[e.team.id].color } : undefined}
              >
                <td className="pos">{i + 1}</td>
                <th scope="row" className="sticky-col">
                  <span className="standings-team">
                    {e.athlete ? (
                      <TeamLogo src={e.athlete.flag} label={e.athlete.country || e.team.name} />
                    ) : (
                      <TeamLogo src={teamLogoUrl(sport, league, e.team)} label={e.team.abbrev || e.team.name} />
                    )}
                    <span className="standings-name">{e.team.displayName || e.team.name}</span>
                    <span className="standings-abbr">{e.team.abbrev || e.team.name}</span>
                  </span>
                </th>
                {columns.map((c) => {
                  const v = statOf(e, c)
                  return (
                    <td key={c.label} className={c.strong ? 'is-strong' : undefined}>
                      {v == null ? '—' : c.streak ? streakText(v) : v}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Guía de colores: una entrada por cada zona que aparece en la tabla, en orden. */
function ZoneLegend({ groups, zones }) {
  if (!zones) return null
  const seen = new Map()
  for (const g of groups) {
    for (const e of sortEntries(g.entries, 'soccer')) {
      const z = zones[e.team.id]
      if (z && !seen.has(z.label)) seen.set(z.label, z)
    }
  }
  if (!seen.size) return null
  return (
    <ul className="zone-legend" aria-label="Qué significa cada color">
      {[...seen.values()].map((z) => (
        <li key={z.label}>
          <span
            className={`zone-swatch zone--${z.category}`}
            style={z.category === 'other' && z.color ? { '--zone': z.color } : undefined}
          />
          {z.label}
        </li>
      ))}
    </ul>
  )
}

/** Tabla de posiciones de la liga, agrupada por conferencia, división o grupo. */
export default function Standings({ data, sport, league, zones }) {
  // Algunas tablas (pilotos de F1, NASCAR) vienen sin nombre: no sirven.
  const groups = (data?.standings ?? [])
    .map((g) => ({ ...g, entries: (g.entries ?? []).filter((e) => e.team?.name || e.team?.displayName) }))
    .filter((g) => g.entries.length)
  const [selected, setSelected] = useState(0)

  if (!groups.length) {
    return (
      <div className="state">
        <h2>No hay tabla de posiciones disponible</h2>
        <p className="muted">ESPN no publica posiciones para esta liga en este momento.</p>
      </div>
    )
  }

  // Muchos grupos chicos (fase de grupos de un torneo) → todos en grilla. Muchas conferencias
  // grandes (NCAA) → se elige una. Pocos grupos → uno debajo del otro.
  const small = groups.every((g) => g.entries.length <= 6)
  const pick = groups.length > 3 && !small
  const shown = pick ? [groups[Math.min(selected, groups.length - 1)]] : groups

  return (
    <div className="standings-wrap">
      <div className="standings-head">
        {data.season?.displayName && <span className="muted small">{data.season.displayName}</span>}
        {pick && (
          <label className="group-picker">
            <span className="muted small">Conferencia</span>
            <select value={Math.min(selected, groups.length - 1)} onChange={(e) => setSelected(Number(e.target.value))}>
              {groups.map((g, i) => (
                <option key={g.conference} value={i}>
                  {groupName(g.conference)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className={small && groups.length > 1 ? 'standings-grid' : 'standings-list'}>
        {shown.map((g) => (
          <StandingsTable
            key={g.conference}
            group={g}
            sport={sport}
            league={league}
            zones={zones}
            // F1: si quedó solo "Constructores" (pilotos vino sin nombres), igual se titula.
            showTitle={!pick && (groups.length > 1 || (data.standings?.length ?? 0) > 1)}
          />
        ))}
      </div>
      <ZoneLegend groups={shown} zones={zones} />
    </div>
  )
}
