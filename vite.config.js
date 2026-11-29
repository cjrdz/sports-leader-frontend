import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// En desarrollo, Vite reenvía /api al servidor sports-leader-mcp y le agrega
// la API key. En producción hace lo mismo la función de api/ (Vercel) o de
// functions/ (Cloudflare Pages). La key nunca llega al navegador.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.API_URL || 'http://localhost:3000'
  const headers = env.API_KEY ? { 'X-API-Key': env.API_KEY } : {}

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target, changeOrigin: true, headers },
      },
    },
  }
})
