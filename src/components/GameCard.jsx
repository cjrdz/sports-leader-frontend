import { teamLogoUrl } from '../leagues.js'
import OddsBar from './OddsBar.jsx'
import { statusInfo } from '../status.js'
import StatusBadge from './StatusBadge.jsx'
import TeamLogo from './TeamLogo.jsx'
import Linescores from './Linescores.jsx'
import { orderCompetitors } from '../partido.js'
import { FightCard, RacingSessions } from './EventSessions.jsx'

function TeamRow({ competitor, sport, league, showScore, dim }) {
  const team = competitor.team
  const name = team?.displayName || team?.name || competitor.athlete?.name || '—'
  const logo = teamLogoUrl(sport, league, team)

  return (
    <div className={`team-row ${competitor.winner ? 'is-winner' : ''} ${dim ? 'is-dim' : ''}`}>
      <TeamLogo src={logo} label={team?.abbrev || name} />
      <div className="team-name">
        <span className="team-full">{name}</span>
        {competitor.record ? <span className="team-record">{competitor.record}</span> : null}
      </div>
      {showScore && <span className="team-score">{competitor.score ?? ''}</span>}
    </div>
  )
}

function IndividualEvent({ event, kind }) {
  const ranked = [...(event.competitors ?? [])]
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .slice(0, 8)
  if (!ranked.length) return <p className="muted small">Sin participantes publicados.</p>

  return (
    <ol className="athlete-list">
      {ranked.map((c, i) => (
        <li key={c.athlete?.id ?? i} className={c.winner ? 'is-winner' : ''}>
          <span className="athlete-pos">{c.order ?? i + 1}</span>
          <span className="athlete-name">{c.athlete?.name ?? c.team?.displayName ?? '—'}</span>
          {kind !== 'pre' && c.score ? <span className="athlete-score">{c.score}</span> : null}
        </li>
      ))}
    </ol>
  )
}

export default function GameCard({ event, sport, league, individual, onOpen }) {
  const { kind } = statusInfo(event)
  const competitors = event.competitors ?? []
  const isIndividual = individual || competitors.some((c) => c.athlete && !c.team)
  const { rows, home, away } = orderCompetitors(competitors, sport)
  const showScore = kind === 'live' || kind === 'final'
  const someoneWon = rows.some((c) => c.winner)
  // Eventos de varios días (F1, UFC): vienen con sus sesiones o peleas.
  const multiDay = !!(event.sessions || event.fights)

  return (
    <article
      className={`card card--${kind} ${onOpen ? 'card--clickable' : ''}`}
      {...(onOpen && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Ver detalle: ${event.name ?? rows.map((c) => c.team?.displayName).join(' vs ')}`,
        onClick: () => onOpen(event),
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(event)
          }
        },
      })}
    >
      <header className="card-head">
        <StatusBadge event={event} withDay={multiDay} />
        {event.venue?.name && (
          <span className="venue" title={[event.venue.name, event.venue.city].filter(Boolean).join(', ')}>
            {event.venue.name}
          </span>
        )}
      </header>

      {multiDay ? (
        <>
          {event.name && <h3 className="event-name">{event.name}</h3>}
          {event.sessions ? <RacingSessions sessions={event.sessions} /> : <FightCard fights={event.fights} />}
        </>
      ) : isIndividual ? (
        <>
          {event.name && <h3 className="event-name">{event.name}</h3>}
          <IndividualEvent event={event} kind={kind} />
        </>
      ) : (
        <div className="teams">
          {rows.map((c, i) => (
            <TeamRow
              key={c.team?.id ?? i}
              competitor={c}
              sport={sport}
              league={league}
              showScore={showScore}
              dim={kind === 'final' && someoneWon && !c.winner}
            />
          ))}
        </div>
      )}

      {!isIndividual && showScore && <Linescores rows={rows} sport={sport} league={league} />}

      {!isIndividual && kind === 'pre' && event.odds && <OddsBar odds={event.odds} home={home} away={away} homeFirst={sport === 'soccer'} />}

      {onOpen && <span className="card-more">Ver estadísticas ›</span>}
    </article>
  )
}
