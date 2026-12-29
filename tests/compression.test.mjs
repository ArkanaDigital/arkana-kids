import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { request } from 'node:http'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createAppServer } from '../server/index.mjs'

const server = createAppServer({publicOrigin: ''})
let origin
before(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

// Read the actual wire format. fetch would decode a compressed response.
async function receive(path, encoding, method = 'GET') {
  const headers = encoding === undefined ? {} : {'Accept-Encoding': encoding}
  const req = request(origin + path, {method, headers})
  req.end()
  const [res] = await once(req, 'response')
  const chunks = []
  for await (const chunk of res) chunks.push(chunk)
  return {status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks)}
}

test('gzip preserves static content and HEAD describes the selected representation', async () => {
  for (const path of ['/', '/app.mjs', '/app.css', '/buku.json', '/vendor/jsQR.js', '/vendor/papan-3d.mjs']) {
    const file = path === '/' ? '/index.html' : path
    const source = readFileSync(new URL('../web' + file, import.meta.url))
    const raw = await receive(path)
    const packed = await receive(path, 'br, gzip, deflate')
    const head = await receive(path, 'gzip', 'HEAD')
    for (const response of [raw, packed, head]) {
      assert.equal(response.status, 200, path)
      assert.equal(response.headers.vary, 'Accept-Encoding')
      assert.equal(response.headers['content-type'], raw.headers['content-type'])
    }
    assert.equal(raw.headers['content-encoding'], undefined)
    assert.deepEqual(raw.body, source)
    assert.ok(packed.body.length < source.length)
    assert.deepEqual(gunzipSync(packed.body), source)
    assert.equal(head.body.length, 0)
    for (const response of [packed, head]) {
      assert.equal(response.headers['content-encoding'], 'gzip')
      assert.equal(Number(response.headers['content-length']), packed.body.length)
    }
  }
})

test('Accept-Encoding respects explicit preferences, exclusions and wildcard precedence', async () => {
  for (const header of ['GZip', 'x-gzip', '*', 'br, *;q=0.5', '*;q=0, gzip', 'gzip;q=0.7, identity;q=0.4']) {
    const response = await receive('/app.mjs', header)
    assert.equal(response.status, 200, header)
    assert.equal(response.headers['content-encoding'], 'gzip', header)
  }
  for (const header of ['', 'br', 'gzip;q=0', 'gzip; q=0.000, *', 'identity, *;q=0', 'gzip;q=0.2, identity;q=0.8']) {
    const response = await receive('/app.mjs', header)
    assert.equal(response.status, 200, header)
    assert.equal(response.headers['content-encoding'], undefined, header)
  }
  for (const header of ['*;q=0', 'gzip;q=0, identity;q=0, *;q=1']) {
    assert.equal((await receive('/app.mjs', header)).status, 406, header)
  }
})

test('binary and small files and API results are not compressed', async () => {
  for (const path of ['/assets/icon-512.png', '/assets/nunito.woff', '/kode.mjs']) {
    const response = await receive(path, 'gzip')
    assert.equal(response.status, 200)
    assert.equal(response.headers['content-encoding'], undefined)
    assert.equal(response.headers.vary, undefined)
    assert.deepEqual(response.body, readFileSync(new URL('../web' + path, import.meta.url)))
  }
  const response = await fetch(origin + '/api/check', {
    method: 'POST',
    headers: {'Content-Type':'application/json', 'Accept-Encoding':'gzip'},
    body: JSON.stringify({id:'JA1-TK-01-01', answers:{}})
  })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-encoding'), null)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal((await response.json()).correct, 0)
})
