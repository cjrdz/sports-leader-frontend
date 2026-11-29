import { useState } from 'react'
import { SPORTS } from '../leagues.js'
import ScrollRow from './ScrollRow.jsx'

// Logo de la liga en el chip. Se cargan las dos versiones (normal y para fondo
// oscuro) y el CSS muestra la que contrasta con el fondo del chip, que cambia
// con el tema y cuando el chip está activo. Si no hay logo o falla, va el emoji.
function LeagueLogo({ logo, emoji }) {
  const [failed, setFailed] = useState(false)
  if (!logo || failed) {
    return (
      <span className="league-logo league-logo--emoji" aria-hidden="true">
        {emoji}
      </span>
    )
  }
  const fail = () => setFailed(true)
  return (
    <span className="league-logo" aria-hidden="true">
      <img className="league-logo-light" src={logo.light} alt="" onError={fail} />
      <img className="league-logo-dark" src={logo.dark ?? logo.light} alt="" onError={fail} />
    </span>
  )
}

function CountryFlag({ country }) {
  const [failed, setFailed] = useState(false)
  if (!country.flag || failed) {
    return (
      <span className="league-logo league-logo--emoji" aria-hidden="true">
        {country.emoji ?? '🏳️'}
      </span>
    )
  }
  return <img className="country-flag" src={country.flag} alt="" onError={() => setFailed(true)} />
}

export default function LeagueSelector({ current, onChange }) {
  const sport = SPORTS.find((s) => s.id === current.sport) ?? SPORTS[0]

  // Deportes con países (fútbol): primero se elige el país y abajo aparecen
  // solo sus ligas. El país activo sale de la liga actual.
  const countries = sport.countries ?? null
  const currentLeague = sport.leagues.find((l) => l.league === current.league)
  const countryId = countries ? (currentLeague?.country ?? countries[0].id) : null
  const leagues = countries ? sport.leagues.filter((l) => l.country === countryId) : sport.leagues

  return (
    <nav className="league-selector" aria-label="Deportes y ligas">
      <ScrollRow className="sport-tabs" role="tablist" label="Deportes" activeKey={sport.id}>
        {SPORTS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === sport.id}
            className={`sport-tab ${s.id === sport.id ? 'is-active' : ''}`}
            onClick={() => s.id !== sport.id && onChange({ sport: s.id, league: s.leagues[0].league })}
          >
            <span className="sport-emoji" aria-hidden="true">
              {s.emoji}
            </span>
            {s.label}
          </button>
        ))}
      </ScrollRow>

      {countries && (
        <ScrollRow className="league-chips country-chips" label="Países" activeKey={countryId}>
          {countries.map((c) => {
            const first = sport.leagues.find((l) => l.country === c.id)
            if (!first) return null
            const active = c.id === countryId
            return (
              <button
                key={c.id}
                className={`chip chip--country ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => !active && onChange({ sport: sport.id, league: first.league })}
                title={c.name}
              >
                <CountryFlag country={c} />
                {c.name}
              </button>
            )
          })}
        </ScrollRow>
      )}

      <ScrollRow className="league-chips" label="Ligas" activeKey={current.league}>
        {leagues.map((l) => (
          <button
            key={l.league}
            className={`chip ${l.league === current.league ? 'is-active' : ''}`}
            aria-pressed={l.league === current.league}
            onClick={() => onChange({ sport: sport.id, league: l.league })}
            title={l.name}
          >
            <LeagueLogo logo={l.logo} emoji={sport.emoji} />
            {l.name}
          </button>
        ))}
      </ScrollRow>
    </nav>
  )
}
