import { test, before, after } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { createAppServer } from '../server/index.mjs'

const server = createAppServer()
let origin
before(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

test('manifest supplies same-origin install icons at the advertised sizes', async () => {
  const page = await (await fetch(origin + '/')).text()
  assert.match(page, /rel="manifest" href="\/manifest\.webmanifest"/)
  const response = await fetch(origin + '/manifest.webmanifest')
  assert.equal(response.headers.get('content-type'), 'application/manifest+json')
  const manifest = await response.json()
  assert.equal(manifest.start_url, '/')
  assert.equal(manifest.scope, '/')
  assert.equal(manifest.display, 'standalone')
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(x => x.sizes === size + 'x' + size)
    assert.equal(icon?.type, 'image/png')
    const url = new URL(icon.src, origin)
    assert.equal(url.origin, origin)
    const png = await fetch(url)
    assert.equal(png.status, 200)
    assert.equal(png.headers.get('content-type'), icon.type)
    const bytes = Buffer.from(await png.arrayBuffer())
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
    assert.equal(bytes.readUInt32BE(16), size)
    assert.equal(bytes.readUInt32BE(20), size)
  }
})

test('worker installs public assets, retires its own old cache, and serves lessons offline', async () => {
  const handlers = new Map()
  const old = 'arkana-kids-ja1-obsolete'
  const other = 'unrelated-app'
  const stores = new Map([[old, new Map()], [other, new Map()]])
  let claimed = false
  class WorkerRequest extends Request {
    constructor(path, options) {
      super(new URL(path, origin), options)
    }
  }
  const caches = {
    async keys() { return [...stores.keys()] },
    async delete(name) { return stores.delete(name) },
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map())
      const store = stores.get(name)
      return {
        async addAll(requests) {
          const entries = await Promise.all(requests.map(async req => {
            const url = new URL(req.url)
            assert.equal(url.origin, origin)
            assert.equal(req.method, 'GET')
            assert.doesNotMatch(url.pathname, /^\/(?:api|server)\b|kunci/i)
            const res = await fetch(req)
            assert.equal(res.status, 200, 'Failed precache for ' + url.pathname)
            return [url.pathname, res]
          }))
          for (const [path, res] of entries) store.set(path, res)
        },
        async match(path) { return store.get(path)?.clone() }
      }
    }
  }
  const self = {
    location: {origin},
    async skipWaiting() {},
    clients: {async claim() { claimed = true }},
    addEventListener(kind, handler) { handlers.set(kind, handler) }
  }
  const worker = await fetch(origin + '/sw.js')
  assert.equal(worker.headers.get('cache-control'), 'no-cache')
  const artwork = await fetch(origin + '/aset.js')
  assert.equal(artwork.status, 200)
  const source = await artwork.text()
  runInNewContext(await worker.text(), {
    importScripts(path) {
      assert.equal(path, '/aset.js')
      runInNewContext(source, {self}, {filename:'web/aset.js'})
    },
    self, caches, URL, Request: WorkerRequest,
    fetch() { assert.fail('Network requested while offline') }
  }, {filename:'web/sw.js'})
  for (const kind of ['install','activate']) {
    let pending
    handlers.get(kind)({waitUntil(task) { pending = task }})
    assert.ok(pending, kind)
    await pending
  }
  assert.ok(claimed)
  assert.equal(stores.has(old), false)
  assert.ok(stores.has(other))
  const active = [...stores].filter(([name]) => name !== other)
  assert.equal(active.length, 1)
  const files = active[0][1]
  function intercept(path, method = 'GET') {
    let reply
    handlers.get('fetch')({
      request: new WorkerRequest(path, {method}),
      respondWith(value) { reply = value }
    })
    return reply
  }
  for (const path of ['/', '/app.mjs', '/app.css', '/latihan.mjs', '/latihan.css',
    '/percobaan.json', '/roket.mjs', '/roket.css', '/amati.mjs', '/amati.css', '/jejak.mjs', '/jejak.css',
    '/manifest.webmanifest', '/scan.mjs', '/buku.json', '/vendor/jsQR.js', '/aset.js', '/ilustrasi.mjs',
    '/guru.mjs', '/narasi.mjs',
    '/dua.mjs', '/dua.css', '/timbangan.mjs', '/timbangan.css', '/hidup.mjs', '/wajah.mjs', '/neraca.mjs', '/neraca.css', '/bobot-toy.mjs', '/bobot-toy.css', '/assets/teluk.webp',
    '/arena.css', '/arena.mjs', '/gerak.mjs', '/adegan.mjs', '/assets/taman.webp', '/assets/taman-tegak.webp', '/objek.mjs', '/vendor/benda.mjs', '/assets/arena.webp',
    '/assets/mainan.webp', '/rute.mjs', '/target.mjs',
    '/halaman.mjs', '/halaman.css', '/papan-fit.css', '/misi.mjs', '/pulau.mjs', '/assets/laut.webp', '/suara.mjs', '/ucapan.mjs', '/assets/ketuk.wav']) {
    assert.ok(files.has(path), path)
  }
  assert.ok(!files.has('/vendor/papan-3d.mjs'), 'No Three.js on initial install')
  assert.ok(![...files.keys()].some(path => /petualangan\/(?:mesin|musim|bebas)/.test(path)), 'No adventure worlds on initial install')
  // Every page must open offline, so each file it imports up front has to be installed too.
  const waiting = ['/app.mjs', '/arena.mjs', '/pulau.mjs', '/neraca.mjs', '/dua.mjs'], seen = new Set(waiting)
  for (const path of waiting) {
    assert.ok(files.has(path), 'Missing from the installed files: ' + path)
    const code = await files.get(path).clone().text()
    for (const [, target] of code.matchAll(/^\s*(?:import|export)\b[^;'"()]*?['"](\.[^'"]+)['"]/gm)) {
      const next = new URL(target, origin + path).pathname
      if (!seen.has(next)) { seen.add(next); waiting.push(next) }
    }
  }
  assert.ok(waiting.includes('/petualangan/akses.mjs'))
  const sound = await intercept('/assets/ketuk.wav')
  assert.equal(sound.headers.get('content-type'), 'audio/wav')
  const wave = Buffer.from(await sound.arrayBuffer())
  assert.equal(wave.toString('ascii', 8, 12), 'WAVE')
  assert.ok(wave.length < 32 * 1024)
  const {responses} = await import('../web/guru.mjs')
  let audioBytes = 0
  for (const name of [...Object.keys(responses), 'hitung','isi','pasangan','soal','kubus','banding','panah']) {
    const voice = await intercept('/assets/guru/' + name + '.mp3')
    assert.equal(voice.headers.get('content-type'), 'audio/mpeg')
    audioBytes += (await voice.arrayBuffer()).byteLength
  }
  assert.ok(audioBytes < 450 * 1024)
  for (const path of files.keys()) {
    const res = await intercept(path)
    assert.equal(res?.status, 200, path)
    assert.ok((await res.arrayBuffer()).byteLength > 0, path)
  }
  const offline = await (await intercept('/buku.json?offline=1')).json()
  assert.equal(Object.keys(offline.worksheets).length, 420)
  assert.equal(offline.edition, 'JA1')
  const {images} = await import('../web/ilustrasi.mjs')
  assert.equal(Object.keys(images).length, 240)
  for (const sheet of Object.values(offline.worksheets)) {
    const picture = images[sheet.id]
    if (sheet.grade > 3) {
      assert.equal(picture, undefined, sheet.id)
      continue
    }
    assert.ok(picture, sheet.id)
    assert.equal(typeof picture.alt, 'string', sheet.id)
    assert.ok(picture.alt.trim(), 'Missing math description for ' + sheet.id)
    assert.equal(picture.rows.length, sheet.kind === 'story' ? sheet.questions.length : 0, sheet.id)
    assert.equal(picture.trail.length > 0, sheet.kind === 'trail', sheet.id)
    for (const path of [picture.hero, picture.demo, ...picture.rows, ...picture.trail]) {
      assert.match(path, /^\/assets\/.+\.webp$/, sheet.id)
      assert.equal(files.get(path)?.headers.get('content-type'), 'image/webp', sheet.id + ' ' + path)
    }
  }
  for (const path of ['/api/check', '/server/kunci.json', '/kunci.json',
    '/private.txt', 'https://other.invalid/buku.json']) {
    assert.equal(intercept(path), undefined, path)
  }
  assert.equal(intercept('/api/check', 'POST'), undefined)
  assert.equal(intercept('/buku.json', 'POST'), undefined)
})

test('kisah dan meja IPA yang disimpan di 3.6.3 tetap lengkap sesudah diperbarui', async () => {
  const handlers={},self={ASSETS_JA1:[],location:{origin},addEventListener(name,fn){handlers[name]=fn},async skipWaiting(){}}
  class WorkerRequest extends Request{constructor(path,options){super(new URL(path,origin),options)}}
  const [source,packs]=await Promise.all([fetch(origin+'/sw.js').then(r=>r.text()),fetch(origin+'/jalur/paket.json').then(r=>r.json())])
  const kode=['N3','A0','H6','S0-B','T0'].flatMap(id=>packs[id].files).filter(path=>path.endsWith('.mjs'))
  const sesudah363=new Set(['ibadah-isi','ibadah-naskah','jari','robot','tempat'].map(name=>'/jalur/'+name+'.mjs'))
  const stores=new Map([['arkana-kids-ja1-v3.6.3',new Map(kode.filter(path=>!sesudah363.has(path)).map(path=>[path,new Response('')]))]])
  const caches={async keys(){return [...stores.keys()]},async open(name){
    if(!stores.has(name))stores.set(name,new Map())
    const store=stores.get(name),add=async req=>{const {pathname}=new URL(req.url);store.set(pathname,new Response(''))}
    return {add,async addAll(list){await Promise.all(list.map(add))},async put(path,res){store.set(path,res)},
      async match(path){return store.get(path)?.clone()},async keys(){return [...store.keys()].map(path=>({url:origin+path}))}}
  }}
  runInNewContext(source,{self,caches,URL,Request:WorkerRequest,importScripts(){}},{filename:'web/sw.js'})
  let pending
  handlers.install({waitUntil(task){pending=task}})
  await pending
  const baru=[...stores].find(([name])=>name!=='arkana-kids-ja1-v3.6.3')[1]
  assert.deepEqual([...new Set(kode)].filter(path=>!baru.has(path)),[])
})

test('3D streams while the cache write is pending and survives a storage failure', async () => {
  const handlers = new Map()
  const self = {location:{origin}, ASSETS_JA1:[], addEventListener(kind,fn){handlers.set(kind,fn)}}
  const req = new Request(origin + '/vendor/papan-3d.mjs')
  let persist, saved, requests=0
  const cache = {
    async match(){return saved?.clone()},
    async put(path,res){
      assert.equal(path, '/vendor/papan-3d.mjs')
      await new Promise(done=>{persist=done})
      saved=res
    }
  }
  let full=false
  runInNewContext(await (await fetch(origin+'/sw.js')).text(), {
    self, URL, importScripts(){},
    caches:{async open(){if(full)throw Error('storage unavailable');return cache}},
    fetch:async path=>{
      assert.equal(path,'/vendor/papan-3d.mjs')
      requests++
      return new Response('export default 42',{headers:{'content-type':'text/javascript'}})
    }
  })
  function load(){
    let reply, writing
    handlers.get('fetch')({request:req,respondWith(value){reply=value},waitUntil(value){writing=value}})
    return {reply,writing}
  }
  const first=load()
  await new Promise(done=>setImmediate(done))
  assert.equal(typeof persist,'function')
  assert.equal(await Promise.race([first.reply.then(r=>r.status),new Promise(done=>setImmediate(()=>done('waiting')))]),200)
  assert.equal(saved,undefined)
  persist()
  await first.writing
  assert.equal(await (await load().reply).text(),'export default 42')
  assert.equal(requests,1)
  full=true
  assert.equal(await (await load().reply).text(),'export default 42')
  assert.equal(requests,2)
})

test('adventure files are remembered on first use, and only those', async () => {
  const handlers = new Map(), store = new Map(), asked = []
  const self = {location:{origin}, ASSETS_JA1:[], addEventListener(kind,fn){handlers.set(kind,fn)}}
  runInNewContext(await (await fetch(origin+'/sw.js')).text(), {
    self, URL, importScripts(){},
    caches:{async open(){return {async match(path){return store.get(path)?.clone()}, async put(path,res){store.set(path,res)}}}},
    fetch:async path=>{
      asked.push(path)
      return new Response('x',{status:path.includes('hilang')?404:200,headers:{'content-type':'text/javascript'}})
    }
  })
  async function load(path, method='GET'){
    let reply, writing
    handlers.get('fetch')({request:new Request(origin+path,{method}),respondWith(value){reply=value},waitUntil(value){writing=value}})
    const response = await reply
    await writing
    return response
  }
  const world='/petualangan/musim0/dunia/e01.mjs'
  assert.equal((await load(world)).status,200)
  assert.equal((await load(world)).status,200)
  assert.deepEqual(asked,[world],'Served from the cache the second time')
  assert.equal((await load('/petualangan/hilang.mjs')).status,404)
  assert.ok(!store.has('/petualangan/hilang.mjs'))
  for (const path of ['/petualangan/../server/kunci.json','/petualangan/kunci.json','/api/check','/petualangan/x.html'])
    assert.equal(await load(path),undefined,path)
  // First visit: the page tells the worker which files it already used.
  let writing
  handlers.get('message')({data:{remember:['/petualangan/main.mjs','/api/check','/server/kunci.json','https://other.invalid/petualangan/a.mjs',7]},waitUntil(value){writing=value}})
  await writing
  assert.deepEqual([...store.keys()],[world,'/petualangan/main.mjs'])
  for (const data of [null,undefined,'lain',{},{remember:'semua'}])handlers.get('message')({data,waitUntil(){assert.fail('Nothing to remember')}})
})

test('42 offline packs match the deployed world, cue files and byte sizes',async()=>{
  const {paket}=await import('../src/paket.mjs')
  const {episode}=await import('../web/petualangan/naskah.mjs')
  const manifest=await (await fetch(origin+'/petualangan/paket.json')).json()
  assert.deepEqual(Object.keys(manifest),Object.keys(episode))
  for(const id in episode){
    assert.deepEqual(manifest[id],await paket(id),id)
    const {files}=manifest[id]
    const scene=files.filter(p=>/\/dunia\/e\d+\.mjs$/.test(p))
    assert.deepEqual(scene,['/petualangan/musim'+episode[id].musim+'/dunia/'+id.toLowerCase()+'.mjs'])
    assert(files.includes('/vendor/papan-3d.mjs'))
    assert(files.some(p=>p.startsWith('/assets/voices/')))
    assert(!files.some(p=>/api|kunci|\.json$/.test(p)))
  }
})

test('an episode never reports success after a quota failure, and a retry reuses saved files',async()=>{
  const paths=['/petualangan/main.mjs','/assets/voices/vo-001.mp3']
  const store=new Map(),asked=[],handlers=new Map()
  let full=true
  const cache={
    match:async path=>store.get(path)?.clone(),
    async put(path,response){
      if(full&&path===paths[1])throw new DOMException('Full','QuotaExceededError')
      store.set(path,response)
    }
  }
  const self={location:{origin},ASSETS_JA1:[],addEventListener:(kind,fn)=>handlers.set(kind,fn)}
  runInNewContext(await (await fetch(origin+'/sw.js')).text(),{
    self,URL,importScripts(){},caches:{async open(){return cache}},
    async fetch(path){
      asked.push(path)
      if(path==='/petualangan/paket.json')return Response.json({E01:{bytes:2,files:paths}})
      return new Response('x',{headers:{'content-type':path.endsWith('mp3')?'audio/mpeg':'text/javascript'}})
    }
  })
  async function send(download){
    let pending,last
    const port={postMessage:data=>{last=data},close(){}}
    handlers.get('message')({data:{episode:'E01',download},ports:[port],waitUntil:t=>{pending=t}})
    await pending
    return last
  }
  assert.equal((await send(false)).ready,false)
  assert.deepEqual(asked,['/petualangan/paket.json'])
  assert.equal((await send(true)).error,'quota')
  assert.equal((await send(false)).ready,false)
  full=false
  assert.equal((await send(true)).ready,true)
  assert.equal((await send(false)).ready,true)
  assert.deepEqual(asked,['/petualangan/paket.json',...paths,paths[1]])
})
