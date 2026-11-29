import { useCallback, useEffect, useMemo, useState } from 'react'
import DateNav from './components/DateNav.jsx'
import GameDetail from './components/detalle/GameDetail.jsx'
import GameCard from './components/GameCard.jsx'
import LeagueSelector from './components/LeagueSelector.jsx'
import { statusInfo } from './status.js'
import { secondsAgo, todayYmd } from './fecha.js'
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

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'live', label: 'En vivo' },
  { id: 'pre', label: 'Próximos' },
  { id: 'final', label: 'Finalizados' },
]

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

function SkeletonGrid() {
  return (
    <div className="grid" aria-busy="true" aria-label="Cargando partidos">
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
  const { game: openGame, open: openDetail, close: closeDetail } = useOpenGame()

  const meta = findLeague(current.sport, current.league) ?? DEFAULT_LEAGUE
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
        <DateNav date={date} onChange={setDate} />
      </header>

      <LeagueSelector current={meta} onChange={changeLeague} />

      <main>
        <div className="toolbar">
          <div className="filters" role="group" aria-label="Filtrar partidos">
            {FILTERS.map((f) => (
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
          <SkeletonGrid />
        ) : !events.length ? (
          <div className="state">
            <h2>No hay partidos de {meta.name} este día</h2>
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
