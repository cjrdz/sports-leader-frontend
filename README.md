# Marcadores

Frontend en React + Vite para ver marcadores en vivo usando la API REST de
[sports-leader-mcp-sv](https://github.com/cjrdz/sports-leader-mcp-sv).

- 30 ligas de 11 deportes (Premier, La Liga, NBA, NFL, MLB, NHL, UFC, F1…)
- Navegación por fecha (ayer / hoy / mañana o cualquier día del calendario)
- Filtros: en vivo, próximos, finalizados
- Marcador por periodo (cuartos, tiempos, entradas)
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
api/[...path].js            # función de Vercel
functions/api/[[path]].js   # función de Cloudflare Pages
src/
├── api.js                  # fetch a /api/scoreboard con manejo de errores
├── leagues.js              # catálogo de ligas y URLs de logos de ESPN
├── fecha.js                # fechas YYYYMMDD y formato en español
├── status.js               # estado del partido (en vivo, final, programado…)
├── hooks/useScoreboard.js  # carga + auto-refresco
├── components/
│   ├── LeagueSelector.jsx
│   ├── DateNav.jsx
│   ├── GameCard.jsx        # tarjeta de partido (equipos o atletas)
│   ├── OddsBar.jsx         # barra de probabilidad
│   ├── StatusBadge.jsx
│   └── TeamLogo.jsx        # logo con respaldo de iniciales
├── App.jsx
└── index.css
```

## Endpoint que usa

`GET /api/scoreboard/:sport/:league?date=YYYYMMDD`

Devuelve `events[]` con `status.state` (`pre` | `in` | `post`), `status.detail`,
`competitors[]` (`homeAway`, `team`, `score`, `linescores`, `winner`, `record`),
`venue` y, cuando hay, `odds.consensus` (`homeNoVigProb`, `awayNoVigProb`,
`drawNoVigProb`, `homeSpread`, `total`).

La respuesta compacta del servidor no trae logos; se arman con el CDN de ESPN y,
si no cargan, se muestran las iniciales del equipo.
