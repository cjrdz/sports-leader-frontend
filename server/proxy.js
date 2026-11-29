// Proxy compartido (Vercel y Cloudflare): reenvía GET /api/* al servidor
// sports-leader-mcp agregando la API key. La key vive solo en el servidor;
// el navegador nunca la ve.
//
// Algunas rutas no van al servidor sino a la API pública de ESPN
// (ver server/espn-routes.js).
import { handleEspnRoute } from './espn-routes.js'

export async function proxyToApi(request, env) {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Método no permitido' }, { status: 405 })
  }

  const incoming = new URL(request.url)
  if (!incoming.pathname.startsWith('/api/')) {
    return Response.json({ error: 'Ruta no permitida' }, { status: 404 })
  }

  const espn = await handleEspnRoute(incoming.pathname, incoming.searchParams)
  if (espn) {
    const headers = espn.maxAge ? { 'Cache-Control': `public, max-age=${espn.maxAge}` } : {}
    return Response.json(espn.body, { status: espn.status, headers })
  }

  const apiUrl = (env.API_URL || '').replace(/\/$/, '')
  if (!apiUrl || !env.API_KEY) {
    return Response.json({ error: 'Faltan API_URL o API_KEY en las variables de entorno.' }, { status: 500 })
  }

  const upstream = await fetch(`${apiUrl}${incoming.pathname}${incoming.search}`, {
    headers: { Accept: 'application/json', 'X-API-Key': env.API_KEY },
  })

  const headers = new Headers({ 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' })
  const retryAfter = upstream.headers.get('Retry-After')
  if (retryAfter) headers.set('Retry-After', retryAfter)
  return new Response(upstream.body, { status: upstream.status, headers })
}
