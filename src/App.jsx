import { useCallback, useEffect, useMemo, useState } from 'react'
import DateNav from './components/DateNav.jsx'
import GameDetail from './components/detalle/GameDetail.jsx'
import GameCard from './components/GameCard.jsx'
import LeagueSelector from './components/LeagueSelector.jsx'
import LeagueLeaders from './components/tablas/LeagueLeaders.jsx'
import Standings from './components/tablas/Standings.jsx'
import { fetchLeaders, fetchStandings, fetchZones } from './api.js'
import { statusInfo } from './status.js'
import { secondsAgo, todayYmd } from './fecha.js'
import { useLeagueData } from './hooks/useLeagueData.js'
import { useScoreboard } from './hooks/useScoreboard.js'
import { DEFAULT_LEAGUE, findLeague } from './leagues.js'

const STORAGE_KEY = 'marcadores:liga'

function loadSavedLeague() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return (saved && findLeague(saved.sport, saved.league)) || DEFAULT_LEAGUE
  } catch {
    return DEFAULT_LEAGUE
  }
}

// El partido abierto vive en la URL (#/partido/deporte/liga/id) para que
// el botón "atrás" lo cierre y el link se pueda compartir.
function parseHash(hash) {
  const m = hash.match(/^#\/partido\/([^/]+)\/([^/]+)\/([^/]+)$/)
  return m ? { sport: decodeURIComponent(m[1]), league: decodeURIComponent(m[2]), eventId: decodeURIComponent(m[3]) } : null
}

function useOpenGame() {
  const [game, setGame] = useState(() => parseHash(window.location.hash))
  const [openedHere, setOpenedHere] = useState(false)

  useEffect(() => {
    const onHash = () => setGame(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const open = useCallback(({ sport, league, eventId }) => {
    setOpenedHere(true)
    window.location.hash = `/partido/${sport}/${league}/${eventId}`
  }, [])

  const close = useCallback(() => {
    if (openedHere) {
      setOpenedHere(false)
      window.history.back()
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      setGame(null)
    }
  }, [openedHere])

  return { game, open, close }
}

// Pestañas de la liga. Posiciones y líderes solo aparecen si la liga los tiene
// (ver flags `standings` / `leaders` en leagues.js).
function viewsFor(meta) {
  const views = [{ id: 'games', label: meta.events.tab }]
  if (meta.standings !== false) views.push({ id: 'standings', label: 'Posiciones' })
  if (meta.leaders !== false) {
    views.push({ id: 'leaders', label: meta.sport === 'soccer' ? 'Goleadores y asistencias' : 'Líderes' })
  }
  return views
}

function ViewTabs({ views, current, onChange }) {
  if (views.length < 2) return null
  return (
    <div className="segmented view-tabs" role="tablist" aria-label="Qué ver de la liga">
      {views.map((v) => (
        <button
          key={v.id}
          role="tab"
          aria-selected={v.id === current}
          className={v.id === current ? 'is-active' : ''}
          onClick={() => onChange(v.id)}
        >
          {v.label}
        </button>
      ))}
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="detail-section" aria-busy="true" aria-label="Cargando">
      <div className="skeleton detail-skeleton detail-skeleton--tall" />
    </div>
  )
}

/** Posiciones o líderes: carga, error y contenido. */
function LeaguePanel({ view, meta }) {
  const isStandings = view === 'standings'
  const { data, error, loading, refreshing, refresh } = useLeagueData(
    view,
    isStandings ? fetchStandings : fetchLeaders,
    { sport: meta.sport, league: meta.league },
  )
  // Zonas de clasificación/descenso: solo existen para fútbol. Si fallan, la
  // tabla se muestra igual, sin colores.
  const zones = useLeagueData('zones', fetchZones, {
    sport: meta.sport,
    league: meta.league,
    enabled: isStandings && meta.sport === 'soccer',
  })

  return (
    <>
      <div className="toolbar">
        <h2 className="panel-title">
          {isStandings ? 'Tabla de posiciones' : meta.sport === 'soccer' ? 'Goleadores y asistencias' : 'Líderes de la temporada'}
          <span className="muted"> · {meta.name}</span>
        </h2>
        <div className="toolbar-right">
          <button className="btn-ghost" onClick={refresh} disabled={loading || refreshing}>
            {refreshing ? 'Actualizando…' : '↻ Actualizar'}
          </button>
        </div>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={refresh} busy={refreshing} />
      ) : loading || !data ? (
        <TableSkeleton />
      ) : (
        <>
          {error && <p className="banner">No se pudo actualizar: {error.message} Mostrando los últimos datos.</p>}
          {isStandings ? (
            <Standings data={data} sport={meta.sport} league={meta.league} zones={zones.data?.zones} />
          ) : (
            <LeagueLeaders data={data} sport={meta.sport} league={meta.league} />
          )}
        </>
      )}
    </>
  )
}

// En femenino para "carreras": Todas, Próximas, Finalizadas.
function filtersFor(events) {
  const f = events.feminine
  return [
    { id: 'all', label: f ? 'Todas' : 'Todos' },
    { id: 'live', label: 'En vivo' },
    { id: 'pre', label: f ? 'Próximas' : 'Próximos' },
    { id: 'final', label: f ? 'Finalizadas' : 'Finalizados' },
  ]
}

// Orden: en vivo primero, luego próximos por hora, luego finalizados.
const RANK = { live: 0, pre: 1, off: 2, final: 3 }

function useTicker(ms) {
  const [, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((n) => n + 1), ms)
    return () => clearInterval(id)
  }, [ms])
}

function UpdatedLabel({ updatedAt, refreshing, autoRefreshSeconds }) {
  useTicker(5000)
  const s = secondsAgo(updatedAt)
  if (refreshing) return <span className="muted small">Actualizando…</span>
  if (s == null) return null
  const ago = s < 10 ? 'recién' : s < 60 ? `hace ${s} s` : `hace ${Math.floor(s / 60)} min`
  return (
    <span className="muted small">
      Actualizado {ago}
      {autoRefreshSeconds ? ` · se refresca cada ${autoRefreshSeconds} s` : ''}
    </span>
  )
}

function SkeletonGrid({ noun }) {
  return (
    <div className="grid" aria-busy="true" aria-label={`Cargando ${noun}`}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card skeleton" />
      ))}
    </div>
  )
}

function ErrorState({ error, onRetry, busy }) {
  return (
    <div className="state state--error" role="alert">
      <h2>{error.message}</h2>
      {error.kind === 'red' && (
        <p>
          Revisá que el servidor esté corriendo en modo HTTP: <code>PORT=3000 npm start</code> en la carpeta de
          sports-leader-mcp.
        </p>
      )}
      {error.kind === 'servidor' && <p>El servidor respondió, pero ESPN no devolvió datos para esta consulta.</p>}
      <button className="btn" onClick={onRetry} disabled={busy}>
        {busy ? 'Reintentando…' : 'Reintentar'}
      </button>
    </div>
  )
}

export default function App() {
  const [current, setCurrent] = useState(loadSavedLeague)
  const [date, setDate] = useState(todayYmd)
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('games')
  const { game: openGame, open: openDetail, close: closeDetail } = useOpenGame()

  const meta = findLeague(current.sport, current.league) ?? DEFAULT_LEAGUE
  const views = viewsFor(meta)
  // Si la liga nueva no tiene la pestaña que estaba abierta, se vuelve a la primera.
  const activeView = views.some((v) => v.id === view) ? view : 'games'
  const { events, error, loading, refreshing, updatedAt, hasLive, autoRefreshSeconds, refresh } = useScoreboard({
    sport: meta.sport,
    league: meta.league,
    date,
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ sport: meta.sport, league: meta.league }))
    } catch {
      // almacenamiento no disponible: no pasa nada
    }
  }, [meta.sport, meta.league])

  useEffect(() => {
    document.title = `${hasLive ? '● ' : ''}${meta.name} · Marcadores`
  }, [meta.name, hasLive])

  const sorted = useMemo(
    () =>
      events
        .map((e) => ({ e, kind: statusInfo(e).kind }))
        .sort((a, b) => RANK[a.kind] - RANK[b.kind] || new Date(a.e.date) - new Date(b.e.date)),
    [events],
  )

  const counts = useMemo(() => {
    const c = { all: sorted.length, live: 0, pre: 0, final: 0 }
    for (const { kind } of sorted) if (kind in c) c[kind]++
    return c
  }, [sorted])

  const visible = filter === 'all' ? sorted : sorted.filter((x) => x.kind === filter)

  function changeLeague(next) {
    setCurrent(next)
    setFilter('all')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1>Marcadores</h1>
            <p className="muted small">Datos en vivo de sports-leader-mcp</p>
          </div>
        </div>
        {activeView === 'games' && <DateNav date={date} onChange={setDate} />}
      </header>

      <LeagueSelector current={meta} onChange={changeLeague} />

      <ViewTabs views={views} current={activeView} onChange={setView} />

      <main>
        {activeView !== 'games' ? (
          <LeaguePanel key={`${activeView}:${meta.sport}/${meta.league}`} view={activeView} meta={meta} />
        ) : (
          <>
            <div className="toolbar">
              <div className="filters" role="group" aria-label={`Filtrar ${meta.events.many}`}>
                {filtersFor(meta.events).map((f) => (
                  <button
                    key={f.id}
                    className={`filter ${filter === f.id ? 'is-active' : ''} ${f.id === 'live' && counts.live ? 'has-live' : ''}`}
                    aria-pressed={filter === f.id}
                    onClick={() => setFilter(f.id)}
                    disabled={loading}
                  >
                    {f.label}
                    <span className="count">{counts[f.id]}</span>
                  </button>
                ))}
              </div>
              <div className="toolbar-right">
                <UpdatedLabel updatedAt={updatedAt} refreshing={refreshing} autoRefreshSeconds={autoRefreshSeconds} />
                <button className="btn-ghost" onClick={refresh} disabled={loading || refreshing}>
                  ↻ Actualizar
                </button>
              </div>
            </div>

            {error && !events.length ? (
              <ErrorState error={error} onRetry={refresh} busy={refreshing} />
            ) : loading ? (
              <SkeletonGrid noun={meta.events.many} />
            ) : !events.length ? (
              <div className="state">
                <h2>
                  No hay {meta.events.many} de {meta.name} este día
                </h2>
                <p className="muted">Probá con otra fecha o con otra liga.</p>
              </div>
            ) : !visible.length ? (
              <div className="state">
                <h2>Nada en esta categoría</h2>
                <button className="btn-ghost" onClick={() => setFilter('all')}>
                  Ver todos
                </button>
              </div>
            ) : (
              <>
                {error && <p className="banner">No se pudo actualizar: {error.message} Mostrando los últimos datos.</p>}
                <div className="grid">
                  {visible.map(({ e }) => (
                    <GameCard
                      key={e.id}
                      event={e}
                      sport={meta.sport}
                      league={meta.league}
                      individual={meta.individual}
                      onOpen={meta.individual ? undefined : (ev) => openDetail({ sport: meta.sport, league: meta.league, eventId: ev.id })}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {openGame && (
        <GameDetail
          key={`${openGame.sport}/${openGame.league}/${openGame.eventId}`}
          sport={openGame.sport}
          league={openGame.league}
          eventId={openGame.eventId}
          onClose={closeDetail}
        />
      )}

      <footer className="footer muted small">
        Horas en tu zona horaria · Probabilidades sin vig según el consenso de casas de apuestas
      </footer>
    </div>
  )
}
