import { translateLabel } from '../../labels.js'

// "Matches: 5, Goals: 3" → "5 PJ · 3 goles"
function translateValue(value) {
  const text = String(value ?? '')
  const m = text.match(/^Matches: (\d+), (Goals|Assists): (\d+)$/)
  if (m) return `${m[3]} ${m[2] === 'Goals' ? 'goles' : 'asist.'} en ${m[1]} PJ`
  return text
}

/** Mejores jugadores de cada equipo por categoría (puntos, goles, yardas…). */
export default function Leaders({ leaders, rows, title = 'Destacados' }) {
  if (!leaders?.length) return null
  const ordered = rows
    .map((c) => leaders.find((l) => l.team?.id === c.team?.id))
    .filter(Boolean)
  const list = ordered.length ? ordered : leaders

  return (
    <section className="detail-section">
      <div className="section-head">
        <h3>{title}</h3>
      </div>
      <div className="leaders">
        {list.map((t) => (
          <div key={t.team?.id} className="leaders-team">
            <h4>{t.team?.displayName}</h4>
            <ul>
              {(t.categories ?? []).slice(0, 5).map((c) => {
                const top = c.leaders?.[0]
                if (!top) return null
                return (
                  <li key={c.name}>
                    <span className="muted small">{translateLabel(c.displayName)}</span>
                    <span className="leader-line">
                      <strong>{top.athlete}</strong>
                      <span className="leader-val">{translateValue(top.value)}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
