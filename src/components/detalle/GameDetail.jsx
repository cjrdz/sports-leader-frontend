import { useEffect, useRef, useState } from 'react'
import { useGameSummary } from '../../hooks/useGameSummary.js'
import { useLineups } from '../../hooks/useLineups.js'
import { findLeague, teamLogoUrl } from '../../leagues.js'
import { orderCompetitors } from '../../partido.js'
import { statusInfo } from '../../status.js'
import Linescores from '../Linescores.jsx'
import OddsBar from '../OddsBar.jsx'
import StatusBadge from '../StatusBadge.jsx'
import TeamLogo from '../TeamLogo.jsx'
import Leaders from './Leaders.jsx'
import Lineups from './Lineups.jsx'
import PlayersTable from './PlayersTable.jsx'
import PlaysList from './PlaysList.jsx'
import TeamStats from './TeamStats.jsx'
import WinProbability from './WinProbability.jsx'

const fmtNumber = new Intl.NumberFormat('es-SV')

function Scoreline({ game, rows, sport, league, showScore }) {
  return (
    <div className="detail-score">
      {rows.map((c, i) => (
        <div key={c.team?.id ?? i} className={`detail-team ${i === 1 ? 'detail-team--right' : ''} ${c.winner ? 'is-winner' : ''}`}>
          <TeamLogo src={teamLogoUrl(sport, league, c.team)} label={c.team?.abbrev} />
          <span className="detail-team-name">{c.team?.displayName ?? c.athlete?.name}</span>
          <span className="detail-team-side muted small">{c.homeAway === 'home' ? 'Local' : 'Visita'}</span>
        </div>
      ))}
      <div className="detail-center">
        {showScore ? (
          <div className="detail-numbers">
            <span>{rows[0]?.score}</span>
            <span className="muted">–</span>
            <span>{rows[1]?.score}</span>
          </div>
        ) : (
          <div className="detail-vs muted">vs</div>
        )}
        <StatusBadge event={game} />
      </div>
    </div>
  )
}

function GameInfo({ gameInfo }) {
  const venue = gameInfo?.venue
  if (!venue && !gameInfo?.attendance) return null
  const place = [venue?.fullName, venue?.address?.city, venue?.address?.state ?? venue?.address?.country]
    .filter(Boolean)
    .join(', ')
  return (
    <p className="detail-info muted small">
      {place}
      {gameInfo?.attendance ? ` · ${fmtNumber.format(gameInfo.attendance)} espectadores` : ''}
    </p>
  )
}

export default function GameDetail({ sport, league, eventId, onClose }) {
  const { data, error, loading, refreshing, isLive, refresh } = useGameSummary({ sport, league, eventId })
  const [tab, setTab] = useState('resumen')
  const dialogRef = useRef(null)
  const meta = findLeague(sport, league)
  // Se piden de nuevo cada vez que se refresca el resumen (cambios y tarjetas en vivo).
  const lineups = useLineups({ sport, league, eventId, refreshKey: data })

  // Cerrar con Escape, bloquear el scroll de fondo y enfocar el panel
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const game = data?.game
  const { rows = [], home, away } = game ? orderCompetitors(game.competitors ?? [], sport) : {}
  const kind = game ? statusInfo(game).kind : null
  const showScore = kind === 'live' || kind === 'final'

  const players = data?.boxscore?.players?.filter((p) => p.categories?.some((c) => c.athletes?.length)) ?? []
  const hasPlays = Boolean(data?.plays?.scoring?.length || data?.plays?.recent?.length)
  const tabs = [
    { id: 'resumen', label: 'Resumen' },
    lineups?.teams?.length === 2 && { id: 'alineaciones', label: 'Alineaciones' },
    players.length && { id: 'jugadores', label: 'Jugadores' },
    hasPlays && { id: 'jugadas', label: 'Jugadas' },
  ].filter(Boolean)
  const activeTab = tabs.some((t) => t.id === tab) ? tab : 'resumen'

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="detail" role="dialog" aria-modal="true" aria-label="Detalle del partido" tabIndex={-1} ref={dialogRef}>
        <header className="detail-top">
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
          <span className="muted small">{meta?.name ?? league}</span>
          <button className="btn-ghost" onClick={refresh} disabled={loading || refreshing}>
            {refreshing ? 'Actualizando…' : '↻'}
          </button>
        </header>

        {loading ? (
          <div className="detail-body">
            <div className="skeleton detail-skeleton" />
            <div className="skeleton detail-skeleton detail-skeleton--tall" />
          </div>
        ) : error && !data ? (
          <div className="detail-body">
            <div className="state state--error" role="alert">
              <h2>{error.message}</h2>
              <button className="btn" onClick={refresh}>
                Reintentar
              </button>
            </div>
          </div>
        ) : (
          <div className="detail-body">
            <Scoreline game={game} rows={rows} sport={sport} league={league} showScore={showScore} />
            <GameInfo gameInfo={data.gameInfo} />
            {showScore && <Linescores rows={rows} sport={sport} league={league} />}
            {isLive && <p className="muted small center">Se actualiza cada 30 s</p>}
            {error && <p className="banner">No se pudo actualizar: {error.message}</p>}

            {tabs.length > 1 && (
              <nav className="detail-tabs" role="tablist">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={activeTab === t.id}
                    className={activeTab === t.id ? 'is-active' : ''}
                    onClick={() => setTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </nav>
            )}

            {activeTab === 'resumen' && (
              <>
                {kind === 'pre' && data.odds?.consensus && (
                  <section className="detail-section">
                    <div className="section-head">
                      <h3>Probabilidad según las casas de apuestas</h3>
                    </div>
                    <OddsBar odds={data.odds} home={home} away={away} homeFirst={sport === 'soccer'} />
                  </section>
                )}
                {kind !== 'pre' && (
                  <WinProbability winProbability={data.winProbability} home={home} away={away} rows={rows} isLive={isLive} />
                )}
                {kind !== 'pre' && <TeamStats boxscore={data.boxscore} rows={rows} />}
                <Leaders
                  leaders={data.leaders}
                  rows={rows}
                  title={kind === 'pre' ? 'Líderes de la temporada' : 'Destacados del partido'}
                />
                {kind === 'pre' && !data.leaders?.length && (
                  <p className="muted center">Las estadísticas aparecen cuando empiece el partido.</p>
                )}
              </>
            )}

            {activeTab === 'alineaciones' && <Lineups lineups={lineups} />}

            {activeTab === 'jugadores' && <PlayersTable players={players} rows={rows} />}

            {activeTab === 'jugadas' && (
              <PlaysList plays={data.plays} sport={sport} league={league} home={home} away={away} rows={rows} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
