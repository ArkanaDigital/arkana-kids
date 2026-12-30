// Uji migrasi versi 2.7 dan 3.0, perpindahan map, paket terputus dan pemulihan 3D offline.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const hits=new Map()
const fail='/assets/voices/jalur-S0-30.mp3'
let offline=false,failOnce=true
const [serve]=server.listeners('request')
server.removeListener('request',serve)
server.on('request',(req,res)=>{
  hits.set(req.url,1+(hits.get(req.url)||0))
  if(failOnce&&req.url===fail){
    failOnce=false
    res.writeHead(503)
    return res.end()
  }
  serve(req,res)
})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'id-ID',hasTouch:true})
  const page=await ctx.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>{if(offline&&!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url())})
  page.setDefaultTimeout(20000)
  // Profil lama buatan dan entri cache dari rilis sebelumnya.
  await page.goto(origin+'/assets/mark.svg')
  await page.evaluate(async()=>{
    localStorage.setItem('arkana.ja1.adventure.v1',JSON.stringify({versi:1,episode:{E30:{dibuka:true,tamat:true,kali:1}},tanda:['E30'],pilihan:{}}))
    localStorage.setItem('arkana.ja1.progress.v1',JSON.stringify({versiNilai:1,grade:4,sheets:{'JA1-S4-01-01':{done:true,updated:1}}}))
    const old=await caches.open('arkana-kids-ja1-v2.7.0')
    await old.put('/assets/voices/E30-tanda-3.mp3',new Response('lama'))
    await old.put('/assets/voices/vo-482.mp3',new Response('lama'))
    await old.add('/assets/voices/E01-01-cerita-2.mp3')
  })
  const go=async path=>page.goto(origin+'/?uji&mutu=kilat#/'+path)
  const wait=selector=>page.locator(selector).first().waitFor()
  const tap=selector=>page.locator(selector).first().tap()
  const click=name=>page.getByRole('button',{name,exact:true}).first().tap()
  await go('')
  await wait('.jalur-nav')
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  assert.equal(await page.locator('[data-grade="4"]').getAttribute('aria-pressed'),'true')
  assert.deepEqual(await page.evaluate(async()=>Promise.all(['/assets/voices/E30-tanda-3.mp3','/assets/voices/vo-482.mp3','/assets/voices/E01-01-cerita-2.mp3'].map(async k=>!!await caches.match(k)))),[false,false,true])
  assert(![...hits.keys()].some(k=>k.startsWith('/assets/voices/jalur-')||k.endsWith('papan-3d.mjs')))
  await tap('[data-jalur-menu]')
  await wait('[data-jalur-menu][data-speaking=true]')
  await tap('.jalur-nav [href="#/ipa"]')
  await wait('[data-ulang][data-speaking=true]')
  await tap('.jalur-nav [href="#/tauhid"]')
  await wait('[data-ulang][data-speaking=true]')
  assert.match(await page.innerText('[data-caption]'),/mengenal Allah/)
  await tap('[data-skip]')
  await click('Pindai QR')
  await page.fill('#code','S4-F')
  await page.locator('#manual').press('Enter')
  await wait('.lab-wrap')
  await wait('[data-ulang][data-speaking=true]')
  await tap('[data-skip]')
  await tap('[data-polos]')
  await wait('#utama[data-faces=off] .lab-wrap')
  await page.reload()
  await wait('#utama[data-faces=off] .lab-wrap')
  await go('jelajah/F6')
  await wait('.jl-list')
  assert.equal(await page.locator('.jl-list article').count(),4)
  await page.evaluate(async()=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    const {labIds,openRecords}=await import('/jalur/progres.mjs')
    const r=openRecords(localStorage)
    for(const g of [4,5,6])for(const id of labIds(g))r.save(id,{evidence:'Simulasi alat'},true)
  })
  await page.reload()
  await wait('.fn-game')
  await go('jurnal/ipa')
  await wait('.jl-list')
  assert.equal(await page.locator('.jl-tile').count(),12)
  await click('Matematika')
  await wait('#panel[open] .jurnal')
  await page.keyboard.press('Escape')
  for(const id of ['S0-F','T0','F4','F5','F6']){
    console.log('Paket',id)
    await go('lembar/'+id)
    await wait('[data-pack]:enabled')
    assert.match(await page.innerText('[data-download]'),/MB/)
    await tap('[data-pack]')
    if(id==='S0-F'){
      await page.getByText(/Paket belum lengkap/).waitFor()
      await click('Coba lagi')
      await click('Simpan offline')
    }
    await page.getByText(/Siap tanpa internet/).waitFor()
    if(id[0]==='F'){
      await go('jelajah/'+id)
      await wait('.fn-alat button')
      if(await page.getByRole('button',{name:'Lanjut',exact:true}).isVisible())await click('Lanjut')
      await click('Mulai misi')
      if(id==='F6'){
        await click('Tambah Putar cap')
        await click('Tambah Putar cap')
        await click('Kunci tiga takik')
      }
      await wait('.fn-input button')
      await tap('.fn-tools button')
      await wait('.fn-alat')
    }
  }
  assert.equal(hits.get('/assets/voices/jalur-S0-02.mp3'),1)
  assert(hits.get(fail)>=2)
  await ctx.setOffline(true)
  offline=true
  for(const id of ['S0-F','T0','F4','F5','F6']){
    console.log('Pulih',id)
    await go('jelajah/'+id)
    await page.reload()
    await wait(id==='S0-F'?'.lab-wrap':id==='T0'?'.th-meja':'.fn-alat')
    if(id[0]==='F'){
      await click('Lanjut')
      await wait('.fn-input button')
    }
    await tap('[data-ulang]')
    await wait('[data-ulang][data-speaking=true]')
    await tap('[data-skip]')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
  }
  await go('tanda/S4-F')
  await wait('.th-tanda')
  assert.match(await page.innerText('.jl-evidence'),/Simulasi alat/)
  await tap('[data-again]')
  await wait('.lab-wrap')
  assert.deepEqual(await page.evaluate(()=>{
    const read=k=>JSON.parse(localStorage.getItem(k))
    return [read('arkana.ja1.adventure.v1').tanda,read('arkana.ja1.progress.v1').grade,read('arkana.jalur.v1.S4-F').variant]
  }),[['E30'],4,1])
  assert.deepEqual(errors,[])
  console.log('Profil 2.7, QR, perpindahan audio, unduh terputus, 5 paket, tiga checkpoint, putar ulang offline dan jurnal lulus.')
  await ctx.close()

  // Profil yang sudah memasang paket IPA sebelum perbaikan model dan kemudi.
  const next=await browser.newPage()
  await next.goto(origin+'/assets/mark.svg')
  const clip='/assets/voices/jalur-S0-02.mp3'
  const before=hits.get(clip)
  await next.evaluate(async path=>{
    const old=await caches.open('arkana-kids-ja1-v3.0.1')
    await old.add(path)
    for(const file of ['jalur/lab-model.mjs','jalur/final-misi.mjs','jalur/paket.json','petualangan/main.mjs','petualangan/mesin/inti.mjs','petualangan/mesin/bahan.mjs','petualangan/paket.json']){
      await old.put('/'+file,new Response('lama'))
    }
  },clip)
  await next.goto(origin+'/')
  await next.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  assert.equal(hits.get(clip),before+1,'cukup satu unduhan untuk menyiapkan profil, tanpa mengunduh ulang rekaman')
  assert(await next.evaluate(async path=>{
    if(await caches.has('arkana-kids-ja1-v3.0.1')||!await caches.match(path))return false
    for(const file of ['jalur/lab-model.mjs','jalur/final-misi.mjs','jalur/paket.json','petualangan/main.mjs','petualangan/mesin/inti.mjs','petualangan/mesin/bahan.mjs','petualangan/paket.json']){
      const r=await caches.match('/'+file)
      if(!r||await r.text()==='lama')return false
    }
    return true
  },clip))
  console.log('Profil 3.0.1 mempertahankan audio dan memperbarui model, misi serta daftar paket.')
}finally{
  await browser.close()
  server.close()
}
