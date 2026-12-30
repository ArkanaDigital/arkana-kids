// Jalankan dengan Playwright dan Chrome pada profil sintetis, tanpa memuat situs eksternal.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {tanda,tandaMain,bismillah} from '../web/petualangan/tanda.mjs'
import {ayat} from '../web/petualangan/tanda-ayat.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const erreurs=[]
const save=process.env.QA_TAUHID
const old={versi:1,tanda:Object.keys({...tanda,...tandaMain}),episode:{E30:{dibuka:true,tamat:true,kali:1,titik:null,pada:1}},pilihan:{},terakhir:null}
const check=async p=>{
  const masalah=await p.evaluate(()=>({
    geser:document.documentElement.scrollWidth-innerWidth,
    sempit:Array.from(document.querySelectorAll('[data-th]')).filter(b=>b.offsetWidth<48||b.offsetHeight<48).map(b=>b.dataset.th)
  }))
  assert.deepEqual(masalah,{geser:0,sempit:[]},p.url())
}
const tap=async(p,...steps)=>{
  for(const action of steps){
    await p.locator('[data-th="'+action+'"]').tap()
    await check(p)
  }
}
const snapshot=async(p,n)=>{if(save)await p.screenshot({path:save+'/'+n+'.png',fullPage:true})}
try{
  const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true,locale:'id-ID',serviceWorkers:'block'})
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>erreurs.push(e.message))
  await p.addInitScript(data=>{
    if(!localStorage.getItem('arkana.ja1.adventure.v1'))localStorage.setItem('arkana.ja1.adventure.v1',JSON.stringify(data))
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
  },old)
  const buka=async id=>{
    await p.goto(base+'#/jelajah/'+id)
    await p.locator('.th-meja').waitFor()
    await check(p)
  }
  const kartu=async id=>{
    await p.waitForURL('**/#/tanda/'+id)
    await p.locator('.th-tanda').waitFor()
    await p.locator('.th-sumber summary').tap()
    await p.locator('.th-tanda [dir=rtl]').first().waitFor()
    assert.equal(await p.locator('.th-sumber a[href="https://quran.com/reciters/174"]').count(),1)
    await check(p)
  }
  // Saat suara otomatis mati, takarir menunjukkan baris terakhir beserta potretnya.
  const cekPotret=async(nama,polos)=>{
    assert.equal(await p.locator('[data-caption] b').textContent(),nama)
    assert.equal(await p.locator('[data-caption] svg circle').count(),polos?0:2)
  }
  // Akses T6 tanpa mengerjakan IPA. Dua akhir dan pemulihan saat tanda padam.
  await buka('T6')
  await tap(p,'tanda','bekal','rute0','pos','lanjut','ukur')
  await p.reload()
  await p.locator('.th-meja').waitFor()
  await snapshot(p,'T6')
  await tap(p,'rute0','rute1','lanjut','izin','titip','antar','kirim','lanjut')
  await kartu('T6')
  await cekPotret('Kila',false)
  await p.locator('[data-again]').tap()
  await tap(p,'bekal','tanda','rute1','pos','lanjut','ukur','rute0','lanjut','izin','titip','alat','kirim','lanjut')
  await kartu('T6')
  assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.match(/^arkana\.jalur\.v1\.[TFS]\d/))),['arkana.jalur.v1.T6'])
  await buka('T0')
  await snapshot(p,'T0')
  await p.locator('[data-ulang]').tap()
  await p.locator('[data-skip]:visible').waitFor()
  await p.locator('[data-skip]').tap()
  await tap(p,'tuang','tuang')
  await p.reload()
  await p.locator('[data-th=balik]').waitFor()
  await p.locator('[data-polos]').tap()
  await p.locator('main[data-faces=off]').waitFor()
  await snapshot(p,'T0-baki')
  await tap(p,'balik','tegak','lanjut','gelas1','tuang','tegak','lanjut')
  await kartu('T0')
  await snapshot(p,'T0-tanda')
  await cekPotret('Lipat',true)
  await p.reload()
  await p.locator('.th-tanda').waitFor()
  await cekPotret('Lipat',true)
  await p.goto(base+'#/ipa')
  await p.locator('.jl-cover.ipa').waitFor()
  await cekPotret('Kila',true)
  await p.setViewportSize({width:320,height:690})
  await buka('T1')
  await tap(p,'uji','kabel','batal','daya','kabel','uji','lanjut','buka','roda','putar','lanjut')
  await kartu('T1')
  await buka('T2')
  await tap(p,'a','tutup','a','b','tutup','lanjut','wadah0','rak','simpan','wadah1','rak','wadah2','rak','wadah3','rak','lanjut')
  await kartu('T2')
  await p.setViewportSize({width:740,height:370})
  await buka('T3')
  await tap(p,'cap','cap-dermaga','peta1','putar','cocok','lanjut','laci','arah','cocok','lanjut','sorot','jalan1','lanjut')
  await kartu('T3')
  await buka('T4')
  await tap(p,'salinan','salinan','salin','lanjut','arsip','ukur','lama','baru','lanjut','tanya')
  await p.locator('.th-sumber summary').tap()
  await tap(p,'lanjut')
  await kartu('T4')
  await p.setViewportSize({width:1180,height:860})
  await buka('T5')
  await tap(p,'panel','depan','uji','balik')
  await snapshot(p,'T5')
  await tap(p,'uji','lanjut','dugaan','depan','balik','simpan','lanjut','nilai','kembali','lanjut')
  await kartu('T5')
  await p.locator('a[href="#/jurnal/tauhid"]').tap()
  await p.locator('.jl-list a[href="#/tanda/T6"]').waitFor()
  assert.equal(await p.locator('.jl-list a').count(),7)
  const simpanan=await p.evaluate(()=>JSON.parse(localStorage.getItem('arkana.ja1.adventure.v1')))
  assert.deepEqual(simpanan.tanda,old.tanda)
  assert.deepEqual(simpanan.episode.E30,old.episode.E30)
  await p.locator('.jl-actions [data-action=journal]').tap()
  await p.locator('.jurnal [data-tanda=E01]').tap()
  await p.locator('.jurnal [data-tilawah="112-1-4"]').waitFor()
  const arab=p.locator('.jurnal .pt-ayat [lang=ar][dir=rtl]')
  assert.deepEqual(await arab.allTextContents(),ayat(tanda.E01.ayat.surah,112,'1–4').arab)
  await p.locator('.jurnal [data-ucap]').tap()
  await p.locator('.jurnal [data-speaking=true]').waitFor()
  await p.locator('.jurnal a[href="https://quran.com/reciters/174"]').evaluate(a=>{
    a.addEventListener('click',e=>e.preventDefault(),{once:true})
    a.click()
  })
  assert.equal(await p.locator('.jurnal [data-ucap]').getAttribute('data-speaking'),'false')
  await p.locator('.jurnal [data-bagian=doa]').tap()
  const klip=()=>p.locator('.jurnal [data-tilawah]').evaluateAll(b=>b.map(x=>x.dataset.tilawah))
  assert.deepEqual(await klip(),['001-1','043-13-16'])
  assert.deepEqual(await arab.allTextContents(),[...bismillah.arab,...ayat(tanda.E42.ayat.surah,43,'13–16').arab])
  assert.equal(await p.locator('.jurnal a[href="https://sunnah.com/muslim:1342"]').count(),1)
  await p.locator('.jurnal [data-bagian=pendamping]').tap()
  assert.equal(await p.locator('.jurnal a[href="https://tanzil.net/"]').count(),1)
  assert.deepEqual(erreurs,[])
  console.log('T0–T6, kedua akhir T6, pemulihan T0 dan T6, mode polos, ulang suara, jurnal lama dan layar 320–1180 px lulus.')
}finally{
  await browser.close()
  server.close()
}
