import { periodLabel } from '../partido.js'

export default function Linescores({ rows, sport, league }) {
  const max = Math.max(0, ...rows.map((c) => c.linescores?.length ?? 0))
  if (!max || max > 12) return null
  const cols = Array.from({ length: max }, (_, i) => periodLabel(sport, league, i))

  return (
    <table className="linescore">
      <thead>
        <tr>
          <th />
          {cols.map((c, i) => (
            <th key={i}>{c}</th>
          ))}
          <th className="ls-total">T</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((c, r) => (
          <tr key={r}>
            <th scope="row">{c.team?.abbrev ?? c.athlete?.name ?? ''}</th>
            {cols.map((_, i) => (
              <td key={i}>{c.linescores?.[i] ?? '–'}</td>
            ))}
            <td className="ls-total">{c.score ?? ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
