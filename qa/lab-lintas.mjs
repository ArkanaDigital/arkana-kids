// #41 · Satu profil sintetis. Simpan tiga paket, selang-seling jalur sesudah jaringan dimatikan.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat&henti#/'
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'id-ID'})
  const p=await ctx.newPage()
  const errors=[]
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  const petualangan='arkana.ja1.adventure.v1',jalur='arkana.jalur.v1.'
  await p.addInitScript(key=>{
    if(navigator.connection)Object.defineProperty(navigator.connection,'saveData',{value:true})
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      versi:1,episode:{E42:{dibuka:true,tamat:false,kali:0,titik:null,pada:1}},tanda:['E01'],pilihan:{},terakhir:null
    }))
  },petualangan)
  const baca=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const mulai=async path=>{await p.goto(base+path);await p.reload()}
  const lab=async(...list)=>{for(const a of list)await p.tap('[data-lab="'+a+'"]')}
  const th=async(...list)=>{for(const a of list)await p.tap('[data-th="'+a+'"]')}
  const episode=async aksi=>p.tap('.pt-tirai [data-aksi='+aksi+']')
  for(const id of ['S6-F','T6']){
    await p.goto(base+'lembar/'+id)
    await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    await p.getByRole('button',{name:'Simpan offline'}).tap()
    await p.getByText(/Siap tanpa internet/).waitFor()
  }
  await p.goto(base+'petualangan/6/6')
  await episode('offline')
  await episode('unduh')
  await p.waitForSelector('.pt-tirai [data-aksi=mulai]')
  assert.match(await p.innerText('.pt-pesan'),/tanpa internet/)
  await ctx.setOffline(true)

  await mulai('jelajah/S6-F')
  await lab('choice-1','next','test','set-0-1','test','next')
  const ipa=await baca(jalur+'S6-F')
  assert.equal(ipa.state.punya,false)
  assert.match(await p.textContent('[data-bekal]'),/Peta jalur air pinjaman/)
  assert.deepEqual(ipa.state.records.map(r=>r.result),['0,5 m sejak rem aktif','2 m sejak rem aktif'])
  await mulai('jelajah/T6')
  await th('tanda','bekal','rute0','pos','lanjut','ukur')
  const tauhid=await baca(jalur+'T6')
  assert.equal(tauhid.state.ukur,true)
  assert(!('punya' in tauhid.state))
  await mulai('petualangan/6/6')
  await episode('offline')
  await episode('mulai')
  await p.waitForFunction(()=>window.petualangan?.id==='E42'&&window.petualangan?.cerita)
  await p.tap('.pt-tombol [data-aksi=lanjut]')
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).episode.E42.titik?.dialog?.n===1,petualangan)
  const titik=(await baca(petualangan)).episode.E42.titik
  assert.equal(titik.tempat,'tikungan')

  await mulai('jelajah/S6-F')
  await p.waitForSelector('[data-unit=S6-F][data-step="2"]')
  assert.deepEqual((await baca(jalur+'S6-F')).state,ipa.state)
  assert.match(await p.textContent('[data-bekal]'),/Peta jalur air pinjaman/)
  await lab('test','set-1-1','test')
  const berikut=await baca(jalur+'S6-F')
  assert.equal(berikut.state.records.at(-1).result,'4 m sejak rem aktif')
  await mulai('jelajah/T6')
  await p.waitForSelector('[data-th=rute1]')
  assert.deepEqual((await baca(jalur+'T6')).state,tauhid.state)
  await th('rute1','lanjut','izin','antar','kirim','lanjut')
  await p.waitForSelector('.th-tanda')
  const akhir=await baca(jalur+'T6')
  assert.equal(akhir.result.akhir,'A')
  await mulai('petualangan/6/6')
  await episode('offline')
  await episode('lanjut')
  await p.waitForFunction(()=>window.petualangan?.id==='E42'&&window.petualangan?.cerita)
  assert.equal(await p.evaluate(()=>window.petualangan.cerita.titik.dialog.n),1)
  const data=await baca(petualangan)
  assert.deepEqual(data.episode.E42.titik,titik)
  assert.deepEqual(data.tanda,['E01'])
  assert.equal(data.episode.E42.tamat,false)
  assert.deepEqual(await baca(jalur+'T6'),akhir)
  assert.deepEqual(await baca(jalur+'S6-F'),berikut)
  assert.equal(berikut.done,false)
  assert.equal(berikut.state.punya,false)
  assert.equal(await baca(jalur+'F5'),null)
  assert.deepEqual(errors,[])
  console.log('S6-F ↔ T6 ↔ E42 luring • hasil rem, titipan, titik dan koleksi tetap terpisah.')
}finally{
  await browser.close()
  server.close()
}
