// Jalankan hanya dengan profil sementara. Server lokal dapat dibuat gagal untuk uji pemulihan.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer()
const [serve]=server.listeners('request')
const hits=[]
let putus=true,rusak=true
server.removeListener('request',serve)
server.on('request',(req,res)=>{
  if(req.url.startsWith('/assets/tilawah/')){
    hits.push(req.url)
    if(rusak&&req.url.endsWith('/002-21.mp3')){
      rusak=false
      res.writeHead(200,{'content-type':'audio/mpeg'})
      return res.end('rusak')
    }
    if(putus&&req.url.endsWith('/001-5.mp3')){
      putus=false
      res.writeHead(503)
      return res.end()
    }
  }
  serve(req,res)
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const root='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
  const c=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  const p=await c.newPage()
  p.setDefaultTimeout(15000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false,slow:true}))
    window.nas=[]
    window.tts=0
    speechSynthesis.speak=()=>window.tts++
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      window.nas.push([this.buffer.duration,this.playbackRate.value])
    }
  })
  const tap=sel=>p.locator(sel).first().tap()
  const siap=()=>p.getByText(/Siap tanpa internet/).first().waitFor()
  const aktif=()=>p.locator('[data-tilawah][data-speaking=true]').waitFor()
  const diam=()=>p.locator('[data-tilawah][aria-pressed=true]').waitFor({state:'hidden'})
  const ikhlas='[data-tilawah="112-1-4"]'
  await p.goto(root+'#/lembar/T0')
  await p.waitForFunction(()=>navigator.serviceWorker?.controller?.state==='activated')
  await p.locator('[data-pack]:enabled').waitFor()
  assert.deepEqual(hits,[])
  await tap('[data-pack]')
  await siap()
  assert.deepEqual(hits.slice().sort(),['/assets/tilawah/016-53.mp3','/assets/tilawah/112-1-4.mp3'])
  await p.evaluate(async()=>{
    const {openRecords}=await import('/jalur/progres.mjs')
    openRecords(localStorage).save('T0',{},true)
  })
  await c.setOffline(true)
  await p.goto(root+'#/tanda/T0')
  await p.reload()
  await tap('.th-sumber summary')
  assert.equal(await p.locator('.th-sumber [dir=rtl]').count(),5)
  await tap(ikhlas)
  await aktif()
  const [durasi,laju]=await p.evaluate(()=>nas.at(-1))
  assert.equal(laju,1)
  assert(Math.abs(durasi-11.416)<.09)
  await tap(ikhlas)
  await diam()
  await tap(ikhlas)
  await aktif()
  await tap('[data-tilawah="016-53"]')
  await aktif()
  assert.equal(await p.locator(ikhlas).getAttribute('aria-pressed'),'false')
  await p.evaluate(()=>dispatchEvent(new Event('gamepaddisconnected')))
  await diam()
  await tap(ikhlas)
  await aktif()
  await p.evaluate(()=>dispatchEvent(new Event('blur')))
  await diam()
  await tap(ikhlas)
  await aktif()
  await tap('.th-sumber summary')
  await diam()
  await tap('.th-sumber summary')
  // Aset keliru sengaja ditaruh di cache. Jangan mainkan atau beralih ke suara sintetis.
  await p.evaluate(async()=>{
    const key=(await caches.keys()).find(v=>v.startsWith('arkana-kids-ja1-'))
    const cache=await caches.open(key)
    await cache.put('/assets/tilawah/112-1-4.mp3',await cache.match('/assets/tilawah/016-53.mp3'))
  })
  const jumlah=await p.evaluate(()=>nas.length)
  await tap(ikhlas)
  await p.getByText(/Tilawah belum dapat diputar/).first().waitFor()
  assert.equal(await p.evaluate(()=>nas.length),jumlah)
  assert(!await p.evaluate(async()=>!!await caches.match('/assets/tilawah/112-1-4.mp3')))
  await c.setOffline(false)
  await tap('a[href="#/jurnal/tauhid"]')
  await tap('.jl-actions [data-action=journal]')
  await tap('[data-bagian=pendamping]')
  await tap('.jurnal [data-pack]:enabled')
  await p.getByText(/Paket belum lengkap/).waitFor()
  await p.getByRole('button',{name:'Coba lagi',exact:true}).tap()
  await p.getByRole('button',{name:'Simpan offline',exact:true}).tap()
  await siap()
  assert.equal(hits.filter(p=>p.endsWith('016-53.mp3')).length,1)
  assert.equal(hits.filter(p=>p.endsWith('002-21.mp3')).length,2)
  await c.setOffline(true)
  await tap('[data-bagian=doa]')
  await tap('[data-tilawah="001-1"]')
  await aktif()
  await diam()
  const hasil=await p.evaluate(async()=>{
    const context=new AudioContext()
    const {sidik}=await import('/petualangan/tilawah.mjs')
    let n=0
    for(const [file,hash] of Object.entries(sidik)){
      const data=await (await fetch('/assets/tilawah/'+file+'.mp3')).arrayBuffer()
      const raw=await crypto.subtle.digest('SHA-256',data)
      if([...new Uint8Array(raw)].map(x=>x.toString(16).padStart(2,'0')).join('')!==hash)throw Error(file)
      const audio=await context.decodeAudioData(data)
      if(audio.duration<1||!audio.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error(file)
      n++
    }
    await context.close()
    return [n,tts]
  })
  assert.deepEqual(hasil,[70,0])
  await p.keyboard.press('Escape')
  await p.goto(root+'#/tauhid')
  await tap('a[href="#/tilawah"]')
  await p.reload()
  await siap()
  const pilih=p.locator('.jl-pilih select')
  assert.equal(await pilih.locator('option').count(),70)
  await tap(ikhlas)
  await aktif()
  await tap('[aria-label="Bacaan berikutnya"]')
  await diam()
  assert.equal(await pilih.evaluate(el=>el.selectedIndex),0)
  await tap('[aria-label="Bacaan sebelumnya"]')
  await p.locator(ikhlas).waitFor()
  await p.setViewportSize({width:320,height:568})
  for(let n=0;n<70;n++){
    await pilih.selectOption({index:n})
    assert.equal(await p.locator('[data-tilawah]').count(),1)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
  }
  if(process.env.QA_GAMBAR)await p.screenshot({path:process.env.QA_GAMBAR,fullPage:true})
  assert.deepEqual(errors,[])
  console.log('Tilawah · T0 tanpa internet, kecepatan asli, ulang, putus stik, pindah fokus, klip tertukar, lanjut unduhan dan 70 MP3 luring lulus.')
}finally{
  await browser.close()
  server.close()
}
