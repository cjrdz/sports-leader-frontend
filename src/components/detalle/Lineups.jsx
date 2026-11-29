// ---------- Ubicación de cada jugador en la cancha ----------
//
// ESPN da la formación ("4-3-3") y la posición de cada titular ("CD-L", "RM",
// "F"…). Se ordena a los jugadores de atrás hacia adelante según su posición y
// se reparten en las líneas de la formación; dentro de cada línea, de
// izquierda a derecha.

function depth(pos = '') {
  const base = pos.replace(/-[LR]$/, '')
  if (/^(G|GK)$/.test(base)) return 0
  if (/^(CD|CB|SW|LB|RB)$/.test(base)) return 1
  if (/WB$/.test(base)) return 1.5
  if (/^(DM|CDM)$/.test(base)) return 2
  if (/^(CM|LM|RM|M)$/.test(base)) return 3
  if (/^(AM|CAM|CF|SS)$/.test(base)) return 4
  return 5 // F, ST, LW, RW, LF, RF
}

function lateral(pos = '') {
  if (/-L$/.test(pos)) return -1
  if (/-R$/.test(pos)) return 1
  if (/^L/.test(pos)) return -2
  if (/^R/.test(pos)) return 2
  return 0
}

function buildLines(team) {
  const [keeper, ...outfield] = [...team.starters].sort(
    (a, b) => depth(a.position) - depth(b.position) || lateral(a.position) - lateral(b.position),
  )
  const sizes = (team.formation ?? '').split('-').map(Number).filter(Boolean)
  const lines = []
  if (sizes.reduce((a, b) => a + b, 0) === outfield.length) {
    let i = 0
    for (const n of sizes) {
      lines.push(outfield.slice(i, i + n))
      i += n
    }
  } else {
    // Formación desconocida: una línea por tipo de posición.
    for (const p of outfield) {
      const d = depth(p.position)
      const last = lines[lines.length - 1]
      if (last && depth(last[0].position) === d) last.push(p)
      else lines.push([p])
    }
  }
  return [[keeper], ...lines.map((l) => [...l].sort((a, b) => lateral(a.position) - lateral(b.position)))]
}

// ---------- Íconos de lo que hizo cada jugador ----------

const EVENT_ICON = {
  goal: { icon: '⚽', title: 'Gol' },
  penalty: { icon: '⚽', title: 'Gol de penal', note: 'P' },
  ownGoal: { icon: '⚽', title: 'Autogol', note: 'AG' },
  assist: { icon: '👟', title: 'Asistencia' },
  yellow: { icon: '🟨', title: 'Tarjeta amarilla' },
  red: { icon: '🟥', title: 'Tarjeta roja' },
}

function EventIcons({ events }) {
  const shown = events.filter((e) => EVENT_ICON[e.type])
  if (!shown.length) return null
  return (
    <span className="lu-events">
      {shown.map((e, i) => {
        const { icon, title, note } = EVENT_ICON[e.type]
        return (
          <span key={i} className={`lu-event lu-event--${e.type}`} title={`${title} ${e.minute}`}>
            {icon}
            {note ? <small>{note}</small> : null}
          </span>
        )
      })}
    </span>
  )
}

function Player({ player, x, y, side }) {
  const out = player.events.find((e) => e.type === 'out')
  return (
    <div className={`lu-player lu-player--${side}`} style={{ left: `${x}%`, top: `${y}%` }}>
      <span className="lu-shirt">
        {player.jersey ?? ''}
        {out && (
          <span className="lu-sub-badge" title={`Salió ${out.minute}`}>
            ↓
          </span>
        )}
      </span>
      <span className="lu-name">{player.shortName}</span>
      <EventIcons events={player.events} />
    </div>
  )
}

/** Una mitad de la cancha: local abajo atacando hacia arriba, visita arriba. */
function TeamOnPitch({ team, side }) {
  const lines = buildLines(team)
  const n = lines.length
  return lines.flatMap((line, li) => {
    // Del arquero (fila 0) a los delanteros, dentro de su mitad de cancha.
    const yHome = 93 - (li * 34) / Math.max(1, n - 1)
    const y = side === 'home' ? yHome : 100 - yHome
    return line.map((p, pi) => {
      const xLeft = ((pi + 1) / (line.length + 1)) * 100
      // La visita ataca hacia abajo: su izquierda queda a la derecha de la pantalla.
      const x = side === 'home' ? xLeft : 100 - xLeft
      return <Player key={p.id ?? `${li}-${pi}`} player={p} x={x} y={y} side={side} />
    })
  })
}

function Bench({ team }) {
  const entered = team.subs.filter((p) => p.subbedIn)
  const unused = team.subs.filter((p) => !p.subbedIn)
  return (
    <div className="lu-bench">
      <h4>
        {team.team.name}
        {team.formation && <span className="muted small"> · {team.formation}</span>}
      </h4>
      {entered.length > 0 && (
        <ul className="lu-bench-list">
          {entered.map((p) => {
            const inEv = p.events.find((e) => e.type === 'in')
            return (
              <li key={p.id}>
                <span className="lu-in">↑ {inEv?.minute}</span>
                <span>
                  <span className="jersey">{p.jersey}</span>
                  {p.name}
                  {p.replaced && <span className="muted small"> por {p.replaced}</span>}
                </span>
                <EventIcons events={p.events} />
              </li>
            )
          })}
        </ul>
      )}
      {unused.length > 0 && (
        <p className="muted small lu-unused">
          <strong>Suplentes sin ingresar:</strong> {unused.map((p) => p.name).join(', ')}
        </p>
      )}
    </div>
  )
}

/** Alineaciones de los dos equipos en una cancha, más los cambios y el banco. */
export default function Lineups({ lineups }) {
  const home = lineups.teams.find((t) => t.homeAway === 'home') ?? lineups.teams[0]
  const away = lineups.teams.find((t) => t !== home)

  return (
    <section className="detail-section">
      <div className="section-head">
        <h3>Alineaciones</h3>
        <span className="muted small">
          {away?.formation} · {home?.formation}
        </span>
      </div>

      <div className="lu-pitch" role="img" aria-label={`Alineaciones: ${away?.team.name} arriba, ${home?.team.name} abajo`}>
        <div className="lu-lines" aria-hidden="true">
          <span className="lu-half" />
          <span className="lu-circle" />
          <span className="lu-box lu-box--top" />
          <span className="lu-box lu-box--bottom" />
        </div>
        <span className="lu-label lu-label--top">{away?.team.name}</span>
        <span className="lu-label lu-label--bottom">{home?.team.name}</span>
        {away && <TeamOnPitch team={away} side="away" />}
        {home && <TeamOnPitch team={home} side="home" />}
      </div>

      <p className="muted small lu-legend">⚽ gol · 👟 asistencia · 🟨 amarilla · 🟥 roja · ↓ salió de cambio · ↑ entró</p>

      <div className="lu-benches">
        {home && <Bench team={home} />}
        {away && <Bench team={away} />}
      </div>
    </section>
  )
}
