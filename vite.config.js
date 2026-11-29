import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handleEspnRoute } from './server/espn-routes.js'

// En desarrollo, Vite reenvía /api al servidor sports-leader-mcp y le agrega
// la API key. En producción hace lo mismo la función de api/ (Vercel) o de
// functions/ (Cloudflare Pages). La key nunca llega al navegador.

// Las rutas que van a ESPN (ver server/espn-routes.js) se atienden acá mismo,
// igual que en producción; el resto sigue al proxy hacia el servidor.
function espnRoutes() {
  return {
    name: 'espn-routes',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET') return next()
        const url = new URL(req.url, 'http://localhost')
        const result = await handleEspnRoute(url.pathname, url.searchParams)
        if (!result) return next()
        res.statusCode = result.status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(result.body))
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.API_URL || 'http://localhost:3000'
  const headers = env.API_KEY ? { 'X-API-Key': env.API_KEY } : {}

  return {
    plugins: [espnRoutes(), react()],
    server: {
      proxy: {
        '/api': { target, changeOrigin: true, headers },
      },
    },
  }
})
