# Marcadores

Frontend en React + Vite para ver marcadores en vivo usando la API REST de
[sports-leader-mcp-sv](https://github.com/cjrdz/sports-leader-mcp-sv).

- 86 ligas de 11 deportes (Premier, La Liga, Liga MX, Libertadores, Copa Oro, NBA, NFL, MLB, NHL, UFC, F1…)
- En fútbol, las ligas se eligen por país (o confederación: UEFA, Concacaf, Conmebol)
- Navegación por fecha (ayer / hoy / mañana o cualquier día del calendario)
- Filtros: en vivo, próximos, finalizados
- Marcador por periodo (cuartos, tiempos, entradas)
- Tabla de posiciones por liga (por conferencia, división o grupo, según el deporte), con colores de
  clasificación a torneos y descenso en fútbol, y una guía de qué significa cada color
- Alineaciones de los partidos de fútbol en una cancha: formación, goles, tarjetas, cambios y suplentes
- Líderes de la temporada: goleadores y asistencias en fútbol; puntos, rebotes, yardas, jonrones… en el resto
- Probabilidad de victoria sin vig, línea y over/under del consenso de casas de apuestas en partidos que no han empezado
- Se actualiza solo: cada 30 s si hay partidos en vivo, cada 2 min si es hoy; se pausa cuando la pestaña está oculta
- Horas en tu zona horaria, modo claro/oscuro automático, responsive

## Cómo correrlo

Necesitás Node.js 20 o más nuevo.

```bash
cp .env.example .env   # y poné API_URL y API_KEY (el baseUrl y apiKey de Bruno)
npm install
npm run dev
```

Abrí `http://localhost:5173`. Vite reenvía `/api` al servidor y le agrega la
API key, así que no hace falta CORS y la key no llega al navegador.

`.env` está en `.gitignore`: **nunca lo subás al repo**.

## Producción (Vercel o Cloudflare Pages)

El frontend siempre llama a `/api/...` en su propio dominio. Una función del
hosting reenvía la petición al servidor y le agrega la key:

- **Vercel**: `api/[...path].js`. Agregá `API_URL` y `API_KEY` en
  Settings → Environment Variables. Build: `npm run build`, salida `dist`.
- **Cloudflare Pages**: `functions/api/[[path]].js`. Agregá `API_URL` y `API_KEY`
  (como secreto) en Settings → Variables and Secrets. Build: `npm run build`,
  salida `dist`.

No usés variables `VITE_` para la key: todo lo que empieza con `VITE_` queda
dentro del JavaScript público. La función solo deja pasar `GET /api/*`.

## Estructura

```
server/proxy.js             # proxy que agrega la API key (lo usan api/ y functions/)
server/leaders.js           # /api/leaders: líderes de la liga desde la API pública de ESPN
server/events.js            # /api/events: F1/NASCAR con todas las sesiones, UFC con toda la cartelera
server/racing-standings.js  # /api/standings/racing: campeonato de pilotos (y constructores) con nombres
server/lineups.js           # /api/lineups: alineaciones de un partido
server/zones.js             # /api/zones: zonas de la tabla (Champions, descenso…) traducidas
server/espn-routes.js       # despacha las rutas que van a ESPN (lo usan el proxy y Vite)
api/[...path].js            # función de Vercel
functions/api/[[path]].js   # función de Cloudflare Pages
src/
├── api.js                  # fetch a /api/scoreboard con manejo de errores
├── leagues.js              # catálogo de ligas y URLs de logos de ESPN
├── fecha.js                # fechas YYYYMMDD y formato en español
├── status.js               # estado del partido (en vivo, final, programado…)
├── hooks/useScoreboard.js  # carga + auto-refresco
├── hooks/useLeagueData.js  # carga de posiciones / líderes con caché en memoria
├── components/
│   ├── LeagueSelector.jsx
│   ├── DateNav.jsx
│   ├── GameCard.jsx        # tarjeta de partido (equipos o atletas)
│   ├── OddsBar.jsx         # barra de probabilidad
│   ├── StatusBadge.jsx
│   ├── TeamLogo.jsx        # logo con respaldo de iniciales
│   └── tablas/
│       ├── Standings.jsx       # tabla de posiciones
│       └── LeagueLeaders.jsx   # líderes por categoría
├── App.jsx
└── index.css
```

## Endpoints que usa

`GET /api/scoreboard/:sport/:league?date=YYYYMMDD`

Devuelve `events[]` con `status.state` (`pre` | `in` | `post`), `status.detail`,
`competitors[]` (`homeAway`, `team`, `score`, `linescores`, `winner`, `record`),
`venue` y, cuando hay, `odds.consensus` (`homeNoVigProb`, `awayNoVigProb`,
`drawNoVigProb`, `homeSpread`, `total`).

`GET /api/standings/:sport/:league` (servidor) devuelve `standings[]` con
`conference` y `entries[]` (`team`, `stats` con nombres como `wins`, `points`,
`winPercent`, `gamesBehind`, `streak`…).

`GET /api/leaders/:sport/:league` **no va al servidor**: el `get_league_leaders`
del servidor solo trae el ID de cada atleta, sin nombre ni equipo. Esta ruta la
atiende el propio proxy (`server/leaders.js`, y Vite en desarrollo) contra la
API pública de ESPN, que no necesita key. Devuelve `categories[]` con
`name`, `displayName` y `leaders[]` (`rank`, `athlete`, `team`, `value`,
`displayValue`).

`GET /api/events/:sport/:league?date=YYYYMMDD` (solo `racing` y `mma`) tampoco va
al servidor: su scoreboard compacto aplana cada evento a la primera competencia,
que en F1 es la Práctica 1 (marcada "Final" aunque la carrera no se haya corrido)
y en UFC la primera pelea preliminar. Esta ruta lee el scoreboard de ESPN y
devuelve `sessions[]` (prácticas, clasificación, sprint, carrera; el estado del
evento sale de la carrera) o `fights[]` (cartelera completa, la estelar primero).

`GET /api/standings/racing/:league` también se lee de ESPN: el servidor manda la
tabla de pilotos con el nombre vacío. Devuelve el mismo formato que el servidor,
con `athlete` (nombre y bandera) en las filas de pilotos y la diferencia con el
líder en `stats.gap`.

`GET /api/lineups/:sport/:league/:eventId` y `GET /api/zones/:sport/:league` también
salen de ESPN: el resumen del servidor no trae alineaciones y sus posiciones no
traen las zonas de clasificación. Las zonas solo existen para fútbol.

Las ligas sin posiciones o sin líderes en ESPN (tenis, UFC, CFL…) están
marcadas con `standings: false` / `leaders: false` en `src/leagues.js`, y esas
pestañas no aparecen.

La respuesta compacta del servidor no trae logos; se arman con el CDN de ESPN y,
si no cargan, se muestran las iniciales del equipo.
