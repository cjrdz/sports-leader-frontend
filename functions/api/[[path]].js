// Cloudflare Pages Function: atiende /api/* y reenvía al servidor con la API key.
// Configurá API_URL y API_KEY en Pages → Settings → Variables and Secrets (como secreto).
import { proxyToApi } from '../../server/proxy.js'

export function onRequestGet({ request, env }) {
  return proxyToApi(request, env)
}
