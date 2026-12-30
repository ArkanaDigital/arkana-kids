import { createServer } from 'node:http'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { checkWorksheet } from './grading.mjs'

const root = fileURLToPath(new URL('../web', import.meta.url))
const contentTypes = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
  '.license': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf'
}))
const policy = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "media-src 'self' blob:", "connect-src 'self'",
  "object-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'"
].join('; ')

// Only regular files under web/ are indexed. Request strings never become filesystem paths.
function indexAssets(dir, prefix = '', assets = new Map()) {
  if (!lstatSync(dir).isDirectory()) throw new Error('Invalid web directory')
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || entry.name === 'server' || entry.isSymbolicLink()) continue
    const path = join(dir, entry.name)
    const route = prefix + '/' + entry.name
    if (entry.isDirectory()) {
      indexAssets(path, route, assets)
      continue
    }
    if (!entry.isFile()) continue
    const ext = extname(entry.name).toLowerCase()
    if (ext === '.json' && !['/buku.json','/percobaan.json','/petualangan/paket.json','/petualangan/tilawah.json','/jalur/paket.json'].includes(route)) continue
    const type = contentTypes.get(ext)
    if (!type) continue
    const body = readFileSync(path)
    const asset = {type, body}
    if (body.length > 1024 && /^(text\/|application\/(?:manifest\+)?json|image\/svg\+xml)/.test(type)) {
      const gzip = gzipSync(body, {level: 6})
      if (gzip.length < body.length) asset.gzip = gzip
    }
    assets.set(route, asset)
  }
  return assets
}

// An explicit coding overrides the wildcard. Identity is allowed by default
// unless the client rejects it directly or rejects every unspecified coding.
function chooseEncoding(header = '') {
  const weights = new Map()
  for (const token of header.toLowerCase().split(',')) {
    const match = token.trim().match(/^(gzip|x-gzip|identity|\*)(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/)
    if (!match) continue
    weights.set(match[1] === 'x-gzip' ? 'gzip' : match[1], Number(match[2] ?? 1))
  }
  const wildcard = weights.get('*')
  const gzip = weights.get('gzip') ?? wildcard ?? 0
  const identity = weights.get('identity')
  if (gzip > 0 && gzip >= (identity ?? 0)) return 'gzip'
  if ((identity ?? wildcard) === 0) return null
  return 'identity'
}

function sameOrigin(req, publicOrigin) {
  const site = req.headers['sec-fetch-site']
  if (site && site !== 'same-origin' && site !== 'none') return false
  const origin = req.headers.origin
  if (!origin) return true // Non-browser clients can omit Origin.
  const protocol = req.socket.encrypted ? 'https' : 'http'
  return origin === (publicOrigin || protocol + '://' + req.headers.host)
}

const maxBytes = 32 * 1024
async function readPayload(req) {
  const parts = []
  let size = 0
  if (Number(req.headers['content-length']) > maxBytes) return 413
  for await (const part of req.iterator({destroyOnReturn: false})) {
    size += part.length
    if (size > maxBytes) return 413
    parts.push(part)
  }
  try {
    const body = new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(parts))
    return {payload: JSON.parse(body)}
  } catch {
    return 400
  }
}

const messages = {
  400: 'Permintaan tidak valid.', 403: 'Asal permintaan tidak diizinkan.',
  404: 'Tidak ditemukan.', 405: 'Metode tidak diizinkan.',
  406: 'Format kompresi tidak tersedia.',
  413: 'Permintaan terlalu besar.', 415: 'Gunakan JSON.',
  500: 'Gagal memproses permintaan.'
}

function reply(res, result) {
  const status = typeof result === 'number' ? result : 200
  const body = status === 200 ? result : {error: messages[status]}
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(body))
}

export function createAppServer({publicOrigin = process.env.PUBLIC_ORIGIN} = {}) {
  const origin = publicOrigin ? new URL(publicOrigin).origin : undefined
  if (origin && !/^https?:\/\//.test(origin)) throw new Error('Invalid PUBLIC_ORIGIN')
  const assets = indexAssets(root)
  const {worksheets} = JSON.parse(assets.get('/buku.json').body)
  const keys = JSON.parse(readFileSync(new URL('./kunci.json', import.meta.url), 'utf8'))
  for (const sheet of Object.values(worksheets)) {
    const key = keys[sheet.id]
    if (!key || sheet.questions.length !== Object.keys(key).length ||
        sheet.questions.some(q => !Object.hasOwn(key, q.id))) {
      throw new Error('Book and answer key do not match')
    }
  }

  async function serve(req, res) {
    res.setHeader('Content-Security-Policy', policy)
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    const raw = req.url.split('?', 1)[0]
    let path
    try {
      path = decodeURIComponent(raw)
    } catch {
      return reply(res, 400)
    }
    if (path === '/api/check') {
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        return reply(res, 405)
      }
      if (!sameOrigin(req, origin)) return reply(res, 403)
      if (req.headers['content-type']?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
        return reply(res, 415)
      }
      const input = await readPayload(req)
      if (typeof input === 'number') {
        if (input === 413) {
          res.setHeader('Connection', 'close')
          req.resume()
        }
        return reply(res, input)
      }
      return reply(res, checkWorksheet(worksheets, keys, input.payload))
    }
    const asset = assets.get(path === '/' ? '/index.html' : path)
    if (!asset) return reply(res, 404)
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD')
      return reply(res, 405)
    }
    let body = asset.body
    if (asset.gzip) {
      res.setHeader('Vary', 'Accept-Encoding')
      const encoding = chooseEncoding(req.headers['accept-encoding'])
      if (!encoding) return reply(res, 406)
      if (encoding === 'gzip') {
        body = asset.gzip
        res.setHeader('Content-Encoding', 'gzip')
      }
    }
    res.writeHead(200, {
      'Content-Type': asset.type,
      'Content-Length': body.length,
      'Cache-Control': 'no-cache'
    })
    res.end(req.method === 'HEAD' ? undefined : body)
  }
  return createServer({requestTimeout: 15000, headersTimeout: 10000}, (req, res) => {
    serve(req, res).catch(() => {
      if (!res.headersSent) reply(res, 500)
      else res.destroy()
    })
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1'
  const port = Number(process.env.PORT || 3000)
  const server = createAppServer()
  server.listen(port, host, () => {
    console.log(`Jejak Angka listening on ${host}:${server.address().port}`)
  })
}
