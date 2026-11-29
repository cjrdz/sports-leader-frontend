import { SPORTS } from '../leagues.js'

export default function LeagueSelector({ current, onChange }) {
  const sport = SPORTS.find((s) => s.id === current.sport) ?? SPORTS[0]

  return (
    <nav className="league-selector" aria-label="Deportes y ligas">
      <div className="sport-tabs" role="tablist">
        {SPORTS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === sport.id}
            className={`sport-tab ${s.id === sport.id ? 'is-active' : ''}`}
            onClick={() => s.id !== sport.id && onChange({ sport: s.id, league: s.leagues[0].league })}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="league-chips">
        {sport.leagues.map((l) => (
          <button
            key={l.league}
            className={`chip ${l.league === current.league ? 'is-active' : ''}`}
            aria-pressed={l.league === current.league}
            onClick={() => onChange({ sport: sport.id, league: l.league })}
            title={l.name}
          >
            {l.name}
          </button>
        ))}
      </div>
    </nav>
  )
}
