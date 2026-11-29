// Vercel Function: atiende /api/* y reenvía al servidor con la API key.
// Configurá API_URL y API_KEY en Vercel → Settings → Environment Variables.
import { proxyToApi } from '../server/proxy.js'

export function GET(request) {
  return proxyToApi(request, process.env)
}
