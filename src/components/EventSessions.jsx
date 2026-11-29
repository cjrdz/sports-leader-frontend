import { useState } from 'react'
import { formatDayTime } from '../fecha.js'

// Sesión que se muestra al abrir la tarjeta: la que está en vivo, si no la
// última que terminó (la clasificación antes de la carrera, la carrera después),
// y si no empezó ninguna, la primera.
function featuredSession(sessions) {
  const live = sessions.find((s) => s.status.state === 'in')
  if (live) return live
  const done = sessions.filter((s) => s.status.state === 'post')
  return done[done.length - 1] ?? sessions[0]
}

function sessionWhen(s) {
  if (s.status.state === 'in') return 'En vivo'
  if (s.status.state === 'post') return 'Terminada'
  return formatDayTime(s.date)
}

/** F1 / NASCAR: horario de cada sesión y resultados de la elegida. */
export function RacingSessions({ sessions }) {
  const [selectedId, setSelectedId] = useState(null)
  const featured = featuredSession(sessions)
  const current = sessions.find((s) => s.id === selectedId) ?? featured
  const started = current.status.state !== 'pre'
  const results = current.results.slice(0, 10)

  return (
    <div className="sessions">
      {sessions.length > 1 && (
        <ul className="session-list" aria-label="Sesiones del fin de semana">
          {sessions.map((s) => (
            <li key={s.id}>
              <button
                className={`session ${s.id === current.id ? 'is-active' : ''} session--${s.status.state || 'pre'}`}
                aria-pressed={s.id === current.id}
                onClick={() => setSelectedId(s.id)}
              >
                <span className="session-name">{s.label}</span>
                <span className="session-when">{sessionWhen(s)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <h4 className="session-title">
        {current.label}
        <span className="muted small">
          {started ? (current.status.state === 'in' ? ' · posiciones en vivo' : ' · resultado') : ' · todavía no empieza'}
        </span>
      </h4>

      {started && results.length ? (
        <ol className="athlete-list">
          {results.map((r, i) => (
            <li key={`${r.name}-${i}`} className={r.winner || (current.type === 'Race' && r.order === 1 && current.status.state === 'post') ? 'is-winner' : ''}>
              <span className="athlete-pos">{r.order ?? i + 1}</span>
              <span className="athlete-name">{r.name}</span>
              {r.team ? <span className="athlete-score">{r.team}</span> : null}
            </li>
          ))}
        </ol>
      ) : current.type === 'Race' && results.length && sessions.some((s) => s.type === 'Qual' && s.status.state === 'post') ? (
        <>
          <p className="muted small">Grilla de salida (según la clasificación):</p>
          <ol className="athlete-list">
            {results.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <span className="athlete-pos">{i + 1}</span>
                <span className="athlete-name">{r.name}</span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="muted small">Empieza {formatDayTime(current.date)}.</p>
      )}
    </div>
  )
}

const WEIGHT_CLASSES = {
  Strawweight: 'Peso paja',
  Flyweight: 'Peso mosca',
  Bantamweight: 'Peso gallo',
  Featherweight: 'Peso pluma',
  Lightweight: 'Peso ligero',
  Welterweight: 'Peso welter',
  Middleweight: 'Peso medio',
  'Light Heavyweight': 'Peso semipesado',
  Heavyweight: 'Peso pesado',
  Catchweight: 'Peso pactado',
}

// "Women's Flyweight" → "Peso mosca femenino"
function weightClass(text) {
  const women = /^Women's /i.test(text)
  const base = text.replace(/^Women's /i, '')
  const es = WEIGHT_CLASSES[base]
  return es ? `${es}${women ? ' femenino' : ''}` : text
}

/** UFC: la cartelera, de la pelea estelar hacia abajo. */
export function FightCard({ fights }) {
  const [expanded, setExpanded] = useState(false)
  if (!fights.length) return <p className="muted small">Cartelera sin publicar.</p>
  const list = expanded ? fights : fights.slice(0, 5)

  return (
    <div className="sessions">
      <ul className="fight-list">
        {list.map((f, i) => (
          <li key={f.id} className={`fight fight--${f.status.state || 'pre'}`}>
            <span className="muted small fight-class">
              {i === 0 ? 'Pelea estelar · ' : ''}
              {weightClass(f.weightClass)}
              {f.status.state === 'in' ? ' · En vivo' : ''}
            </span>
            <span className="fight-row">
              {f.fighters.map((x, j) => (
                <span key={j} className={`fighter ${x.winner ? 'is-winner' : ''} ${f.status.state === 'post' && !x.winner ? 'is-dim' : ''}`}>
                  {x.name}
                  {x.record ? <span className="muted small"> ({x.record})</span> : null}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {fights.length > 5 && (
        <button className="btn-ghost btn-block" onClick={() => setExpanded((x) => !x)}>
          {expanded ? 'Ver menos' : `Ver cartelera completa (${fights.length} peleas)`}
        </button>
      )}
    </div>
  )
}
