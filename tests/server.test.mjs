import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { request } from 'node:http'
import { once } from 'node:events'
import { createAppServer } from '../server/index.mjs'

const load = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
const keys = load('../server/kunci.json')
const {worksheets} = load('../web/buku.json')
let base
const server = createAppServer({publicOrigin: ''})
before(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

async function post(body, headers = {}, url = base) {
  const response = await fetch(url + '/api/check', {
    method: 'POST', headers: {'Content-Type':'application/json; charset=UTF-8', ...headers},
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })
  assert.equal(response.headers.get('cache-control'), 'no-store')
  return {status: response.status, data: await response.json()}
}

// Convert each key to its client submission shape. Never return keys from the HTTP API.
function submitted(value) {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'object') {
    if ('valid' in value) return {valid:value.valid, correct:value.valid ? '' : String(value.correct)}
    return {upper:value.upper.map(String), lower:value.lower.map(String), selected:value.selected}
  }
  return String(value)
}

test('every printed worksheet grades over HTTP, with exact result fields and IDs', async () => {
  assert.equal(Object.keys(worksheets).length, 420)
  assert.deepEqual(Object.keys(keys).sort(), Object.keys(worksheets).sort())
  for (const {id, questions} of Object.values(worksheets)) {
    const answers = Object.fromEntries(questions.map(q => [q.id, submitted(keys[id][q.id])]))
    const {status, data} = await post({id, answers}, {Origin:base})
    assert.equal(status, 200)
    const all = Object.fromEntries(questions.map(q => [q.id, true]))
    assert.deepEqual(data, {results:all, correct:questions.length, total:questions.length}, id)
  }
})

test('blank input is never zero or a correct answer, including missing subanswers', async () => {
  for (const {id, questions} of Object.values(worksheets)) {
    const answers = Object.fromEntries(questions.map((q, i) => [q.id, i % 2 ? '  ' : '']))
    const {status, data} = await post({id, answers})
    assert.equal(status, 200)
    assert.deepEqual(data, {
      results:Object.fromEntries(questions.map(q => [q.id, false])),
      correct:0, total:questions.length
    }, id)
  }
})

async function expectAnswer(code, number, accepted, rejected) {
  const id = 'JA1-' + code
  const qid = worksheets[id].questions[number - 1].id
  for (const [inputs, expected] of [[accepted,true],[rejected,false]]) {
    for (const input of inputs) {
      const {status, data} = await post({id,answers:{[qid]:input}})
      assert.equal(status, 200)
      assert.equal(data.results[qid], expected, qid + ' ' + JSON.stringify(input))
      assert.equal(data.correct, Number(expected))
      assert.equal(data.total, worksheets[id].questions.length)
    }
  }
}

test('localized numbers, optional units, currency, percentages and clocks', async () => {
  await expectAnswer('S5-01-04', 1, ['3739','3.739','3 739','3.739,00'], ['3,739','3739x','3 7 39'])
  await expectAnswer('S5-04-10', 1, ['3,6 KG','3,60kg','3.6','18 / 5'], ['3,6 g','3,6 kg g','36','3,6 cm'])
  await expectAnswer('S2-06-08', 1, ['rp 1.000','1000','Rp1.000,00','1000 rupiah'], ['1','1,000','Rp'])
  await expectAnswer('S6-04-06', 1, ['70%','70 %','70','70 persen'], ['0,7%','7%','700'])
  await expectAnswer('S2-06-02', 1, ['07.30','7:30','pukul 07:30'], ['7,30','7.3','0730','07:60','7'])
  await expectAnswer('S4-04-10', 2, ['pita b', 'PITA  B','B'], ['pita','Pita A','1'])
  await expectAnswer('TK-03-04', 1, ['7 roti', '7'], ['7 kotak', '7,1'])
  await expectAnswer('S5-05-02', 1, ['24 m²','24 m2','24'], ['24 m','24 cm²'])
})

test('fractions agree exactly and instructions for specified forms are respected', async () => {
  await expectAnswer('S6-02-03', 1, ['2/4','1/2 kg',' 0,50 ','½'], ['1/0','0/0','50','0,5001'])
  await expectAnswer('S5-03-05', 1, ['1/2','1 / 2'], ['2/4','0,5'])
  await expectAnswer('S4-04-08', 2,
    [{valid:false,correct:'9'}, {valid:false,correct:'9/15'}],
    [{valid:false,correct:'3/5'}, {valid:false,correct:''}, {valid:true}])
  await expectAnswer('S5-04-06', 1, ['3,8','3.80'], ['19/5','380'])
  await expectAnswer('S3-05-03', 1, ['1/3'], ['2/6','0,33'])
})

test('every part of structured answers and the selected fork matter', async () => {
  await expectAnswer('TK-03-08', 1, [{valid:true},{valid:true,correct:'x'}], [{}, {valid:'true'}, 'true'])
  await expectAnswer('TK-03-08', 2, [{valid:false,correct:'6'}],
    [{valid:false},{valid:true,correct:'6'},{valid:false,correct:'5'}])
  const fork = {upper:['12','10'], lower:['15','13'],selected:'lower'}
  await expectAnswer('TK-05-06', 1, [fork], [{...fork,upper:[]},{...fork,lower:['15','']},{...fork,selected:'upper'}])
  await expectAnswer('TK-03-06', 1, [['+3','-1']], [['3','-1'],['+3','+1'],['+3']])
  await expectAnswer('TK-01-04', 1, [['1','2','3']], [['1','2'],['3','2','1'],'1,2,3'])
  await expectAnswer('S1-01-02', 1, ['b',' B '], ['2',null,{},true])
  await expectAnswer('TK-01-01', 1, ['1'], [1,['1'],false,null,'1e0','1 + 0','1.000','1'.repeat(100)])
  await expectAnswer('TK-01-08', 3, ['0'], [null,[],{},'',' ',false,'0/0'])
})

test('API validates shape, identifiers, body limit, method and origin', async () => {
  const id='JA1-TK-01-01'
  const payload={id,answers:{}}
  for (const body of ['{','null','413',{}, {id}, {id,answers:[]}, {id,answers:{unknown:'1'}},
    '{"id":"JA1-TK-01-01","answers":{"__proto__":"1"}}']) {
    assert.equal((await post(body)).status,400)
  }
  for (const name of ['no-sheet','__proto__','constructor','toString']) {
    assert.equal((await post({...payload,id:name})).status,404)
  }
  assert.equal((await post(' '.repeat(40000))).status,413)
  assert.equal((await post(payload,{'Content-Type':'text/plain'})).status,415)
  assert.equal((await post(payload,{Origin:'https://unrelated.invalid'})).status,403)
  assert.equal((await post(payload,{'Sec-Fetch-Site':'cross-site'})).status,403)
  assert.equal((await post(payload,{Origin:'null'})).status,403)
  assert.equal((await fetch(base + '/api/check')).status,405)
})

test('the static server serves only indexed web files', async () => {
  const routes = [['/buku.json','application/json'],['/kode.mjs','text/javascript'],
    ['/sw.js','text/javascript'],['/manifest.webmanifest','application/manifest+json'],['/','text/html']]
  for (const [path,mime] of routes) {
    const res = await fetch(base + path)
    assert.equal(res.status,200)
    assert.ok(res.headers.get('content-type').startsWith(mime))
    assert.equal(res.headers.get('cache-control'),'no-cache')
    assert.match(res.headers.get('permissions-policy'), /camera=\(self\)/)
    assert.match(res.headers.get('content-security-policy'), /script-src 'self';/)
    assert.match(res.headers.get('content-security-policy'), /style-src 'self' 'unsafe-inline'/)
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),
      readFileSync(new URL('../web' + (path === '/' ? '/index.html' : path), import.meta.url)))
  }
  const head = await fetch(base + '/buku.json', {method:'HEAD'})
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  // Send exact raw request targets rather than letting a URL client normalize dot segments.
  for (const path of ['/kunci.json', '/server/kunci.json', '/server/index.mjs', '/package.json',
    '/.git/config','/../server/kunci.json','/%2E%2E%2Fserver%2Fkunci.json',
    '/..%5cserver%5ckunci.json','/buku.json%00','/%','/tests/server.test.mjs']) {
    await new Promise((resolve, reject) => {
      const req = request(base, {path}, res => {
        try {
          assert.ok([400,404].includes(res.statusCode),path)
          res.resume()
          res.on('end',resolve)
        } catch (e) { reject(e) }
      })
      req.on('error',reject)
      req.end()
    })
  }
})

test('chunked requests are subject to the same byte limit', async () => {
  const status = await new Promise((resolve, reject) => {
    const req = request(base + '/api/check', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked'}
    }, res => {
      res.resume()
      resolve(res.statusCode)
    })
    req.on('error', reject)
    req.write('{"id":"JA1-TK-01-01","answers":{"JA1-TK-01-01-01":"')
    for (let i = 0; i < 5; i++) req.write('0'.repeat(8192))
    req.end('"}}')
  })
  assert.equal(status, 413)
})

test('HTTPS reverse proxy origin is explicit, never inferred from forwarded request headers', async () => {
  const expected = 'https://latihan.example'
  const proxied = createAppServer({publicOrigin:expected})
  proxied.listen(0,'127.0.0.1')
  await once(proxied,'listening')
  try {
    const url = 'http://127.0.0.1:' + proxied.address().port
    const input = {id:'JA1-TK-01-01',answers:{}}
    assert.equal((await post(input, {Origin:expected}, url)).status,200)
    assert.equal((await post(input, {
      Origin:'https://other.example', 'X-Forwarded-Host':'other.example'
    },url)).status,403)
  } finally {
    proxied.close()
  }
})

test('Context-specific optional units respect object, dimension and the current step', async () => {
  await expectAnswer('TK-06-01', 1, [['12 keping','14 keping','13 keping']], [['12 kantong','14','13'],['10','12','11']])
  await expectAnswer('S1-02-05', 1, ['11 pensil'], ['11 buku'])
  await expectAnswer('S1-04-02', 1, ['4 ubin'], ['4 pensil'])
  await expectAnswer('S1-06-10', 3, ['3 koin Rp100','3 koin','3'], ['3 koin Rp500','Rp3'])
  await expectAnswer('S2-05-02', 1, ['3 kancing'], ['3 kotak'])
  await expectAnswer('S3-04-06', 1, ['Rp1.000','1000 rupiah'], ['Rp1','1.000 gram'])
  const fix = correct => ({valid:false,correct})
  await expectAnswer('S3-04-09', 2, [fix('Rp2.300')], [fix('2300 liter')])
  await expectAnswer('S3-06-07', 2, [fix('350 g'),fix('350 gram')], [fix('350 kg')])
  await expectAnswer('S4-05-04', 1, ['21 m²','21 meter persegi'], ['21 m','21 cm²'])
  await expectAnswer('S5-05-07', 1, [['40 cm²','8 cm']], [['40 cm','8 cm²']])
  await expectAnswer('S5-06-09', 1, ['40 paket'], ['40 cm'])
  await expectAnswer('S6-05-05', 1, [['2 jam','120 menit']], [['2 menit','120 jam']])
  await expectAnswer('S6-05-07', 4, ['7,5 liter per menit','7.5 L/menit'], ['7,5 liter','7,5 liter/jam'])
})
