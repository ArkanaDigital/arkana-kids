// Uji paket mandiri dengan profil baru. Hentikan satu MP3 di server lalu lanjutkan tanpa membersihkan cache.
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const {E01}=JSON.parse(readFileSync(new URL('../web/petualangan/paket.json',import.meta.url)))
const suara=E01.files.filter(f=>f.endsWith('.mp3'))
const app=createAppServer({publicOrigin:''})
const [layani]=app.listeners('request')
app.removeListener('request',layani)
const hit=new Map()
let putus=true
app.on('request',(req,res)=>{
  hit.set(req.url,(hit.get(req.url)||0)+1)
  if(putus&&req.url===suara.at(-1)){res.writeHead(503);return res.end()}
  layani(req,res)
})
app.listen(0,'127.0.0.1')
await once(app,'listening')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
try{
  const c=await browser.newContext({viewport:{width:360,height:640},hasTouch:true})
  const p=await c.newPage()
  p.setDefaultTimeout(90000)
  await p.addInitScript(()=>{
    if(navigator.connection)Object.defineProperty(navigator.connection,'saveData',{value:true})
  })
  const base='http://127.0.0.1:'+app.address().port+'/?uji&mutu=kilat&henti'
  await p.goto(base+'#/latihan/JA1-TK-01-01')
  await p.evaluate(async()=>{await navigator.serviceWorker.ready})
  // 16 suara Peta sengaja ikut pemasangan awal supaya Peta bersuara tanpa internet. Suara lain tetap menunggu izin.
  assert.deepEqual([...hit.keys()].filter(f=>/\/musim\d|papan-3d|paket\.json|\/voices\/(?!peta-)/.test(f)),[])
  await p.goto(base+'#/petualangan/0/1')
  const tombol=a=>p.locator('.pt-tirai [data-aksi="'+a+'"]')
  const klik=a=>tombol(a).click()
  await klik('offline')
  await tombol('unduh').waitFor()
  assert.match(await p.innerText('.pt-pesan'),/MB.*Wi-Fi/)
  assert(!suara.some(f=>hit.has(f)),'Tanpa izin tidak boleh mengunduh suara')
  await klik('unduh')
  await tombol('lagi').waitFor()
  assert.match(await p.innerText('.pt-pesan'),/belum lengkap/)
  putus=false
  await klik('lagi')
  await klik('unduh')
  await tombol('mulai').waitFor()
  assert.match(await p.innerText('.pt-pesan'),/tanpa internet/)
  assert.equal(hit.get(suara[0]),1)
  assert.equal(hit.get(suara.at(-1)),2)
  const cache=await p.evaluate(()=>caches.keys())
  assert.equal(cache.length,1)
  const paths=await p.evaluate(async key=>(await (await caches.open(key)).keys()).map(r=>new URL(r.url).pathname),cache[0])
  for(const path of E01.files)assert(paths.includes(path),path)
  assert(!paths.some(f=>/api\/|kunci|e02\.mjs/.test(f)))
  await c.setOffline(true)
  await p.reload()
  await klik('offline')
  await tombol('mulai').waitFor()
  assert.match(await p.innerText('.pt-pesan'),/tanpa internet/)
  await klik('mulai')
  await p.waitForFunction(()=>!!globalThis.petualangan?.cerita)
  assert(await p.evaluate(async src=>(await (await fetch(src)).arrayBuffer()).byteLength>500,suara.at(-1)))
  console.log('E01',E01.bytes,'bytes,',suara.length,'MP3. Hemat data, putus, lanjut, buka dan main offline lulus.')
}finally{await browser.close();app.close()}
