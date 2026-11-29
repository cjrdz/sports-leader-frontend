// Vercel Serverless Function: atiende /api/* y reenvía al servidor con la API key.
// Configurá API_URL y API_KEY en Vercel → Settings → Environment Variables.
import { handleEspnRoute } from '../server/espn-routes.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  const incoming = new URL(req.url, `https://${req.headers.host}`)
  if (!incoming.pathname.startsWith('/api/')) {
    return res.status(404).json({ error: 'Ruta no permitida' })
  }

  const espn = await handleEspnRoute(incoming.pathname, incoming.searchParams)
  if (espn) {
    if (espn.maxAge) res.setHeader('Cache-Control', `public, max-age=${espn.maxAge}`)
    return res.status(espn.status).json(espn.body)
  }

  const apiUrl = (process.env.API_URL || '').replace(/\/$/, '')
  if (!apiUrl || !process.env.API_KEY) {
    return res.status(500).json({ error: 'Faltan API_URL o API_KEY en las variables de entorno.' })
  }

  try {
    const upstream = await fetch(`${apiUrl}${incoming.pathname}${incoming.search}`, {
      headers: { Accept: 'application/json', 'X-API-Key': process.env.API_KEY },
    })

    const contentType = upstream.headers.get('Content-Type') || 'application/json'
    res.setHeader('Content-Type', contentType)
    const retryAfter = upstream.headers.get('Retry-After')
    if (retryAfter) res.setHeader('Retry-After', retryAfter)

    const body = await upstream.text()
    return res.status(upstream.status).send(body)
  } catch (err) {
    return res.status(502).json({ error: `No se pudo conectar con el servidor: ${err.message}` })
  }
}
