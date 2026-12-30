// Kado, pintu, permainan bonus, cerita dan Bahasa di browser sungguhan, digeser dengan penunjuk seperti jari anak.
//   node qa/bonus.mjs                    semua bagian
//   node qa/bonus.mjs kado permainan     bagian tertentu: kado, permainan, cerita, bahasa, muat, luring
//   node qa/bonus.mjs bahasa:B0-K        satu isi saja
import assert from 'node:assert/strict'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {cerita,permainan,pintu} from '../web/bonus/daftar.mjs'
import {bahasa,idBahasa} from '../web/jalur/bahasa-isi.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const asal='http://127.0.0.1:'+server.address().port,browser=await playwright.chromium.launch()

async function buka(hash,{siap={},l=390,t=844,mutu='kilat',luring=false}={}){
  const context=await browser.newContext({viewport:{width:l,height:t},hasTouch:true,serviceWorkers:luring?'allow':'block'})
  await context.addInitScript(s=>{for(const [k,v] of Object.entries(s))if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},siap)
  const page=await context.newPage(),salah=[],klip=[]
  page.on('pageerror',e=>salah.push(e.message))
  page.on('requestfinished',r=>{const m=r.url().match(/voices\/(.+)\.mp3/);if(m)klip.push(m[1])})
  page.on('response',r=>{if(r.status()===404)salah.push('404 '+r.url())})
  await page.goto(asal+'/?uji&mutu='+mutu+hash)
  return Object.assign(page,{salah,klip,
    game:(f,x)=>page.evaluate(([f,x])=>{const g=document.querySelector('.bn canvas')?.bonus?.game,v=g?.[f];return typeof v==='function'?v(x):v},[f,x]),
    siap:()=>page.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.game&&!document.querySelector('.bn-tunggu'),null,{timeout:45000}),
    simpanan:k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),
    async geser([x,y],[u,v],langkah=8){await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(40);for(let i=1;i<=langkah;i++){await page.mouse.move(x+(u-x)*i/langkah,y+(v-y)*i/langkah);await page.waitForTimeout(16)}await page.mouse.up()},
    async tutup(){assert.deepEqual(salah,[],hash);await context.close()}})
}
const tunggu=async(apa,f,ms=20000)=>{const t=Date.now();for(;;){const v=await f();if(v)return v;if(Date.now()-t>ms)throw Error('Terlalu lama: '+apa);await new Promise(r=>setTimeout(r,120))}}
const terbuka={'arkana.hadiah.v1':{v:1,dibuka:40,pintu,letak:[],lihat:144,malam:false,kenal:[]}}

async function kado(){
  const p=await buka('#/halaman');await p.siap()
  // Pita ditarik ke atas. Kado selamat datang tersedia sebelum anak belajar.
  await p.waitForTimeout(1800)
  const [x,y]=await p.evaluate(()=>{const D=document.querySelector('.bn canvas').bonus;let g;D.M.adegan.traverse(o=>{if(o.userData?.tutup)g=o});return D.diLayar(D.pusat(g))})
  await p.geser([x,y],[x,y-150])
  await p.waitForSelector('[data-tutup]',{timeout:20000})
  let h=await p.simpanan('arkana.hadiah.v1')
  assert.equal(h.dibuka,1);assert.deepEqual(h.pintu,[])
  await p.click('[data-tutup]')
  await tunggu('mainan pertama ada di halaman',async()=>(await p.simpanan('arkana.hadiah.v1')).letak.length===1)
  // Mainannya digeser, lalu letaknya tersimpan.
  await p.waitForTimeout(1200)
  const awal=(await p.simpanan('arkana.hadiah.v1')).letak[0]
  const titik=await p.evaluate(id=>{const D=document.querySelector('.bn canvas').bonus,g=D.game.terpasang.get(id);return D.diLayar(D.pusat(g.g||g))},awal.id)
  await p.geser(titik,[titik[0]+(titik[0]>195?-90:90),titik[1]+30])
  await tunggu('letak baru',async()=>{const l=(await p.simpanan('arkana.hadiah.v1')).letak[0];return Math.hypot(l.x-awal.x,l.z-awal.z)>.3})
  // Satu kunci membuka satu pintu pilihan.
  await p.evaluate(()=>{location.hash='#/pintu'});await p.waitForSelector('[data-pintu]')
  assert.equal(await p.locator('.bn-pintu.buka').count(),0)
  await p.click('[data-pintu=kue]');await p.waitForSelector('#panel[open] .bn-tanya')
  await p.locator('#panel .btn:not(.outline)').first().click()
  await tunggu('Dapur Kue terbuka',()=>p.evaluate(()=>location.hash==='#/bonus/kue'));await p.siap()
  h=await p.simpanan('arkana.hadiah.v1');assert.deepEqual(h.pintu,['kue'])
  await p.evaluate(()=>{location.hash='#/bonus/cuci'});await p.waitForSelector('[data-pintu]')
  await p.click('[data-pintu=cuci]');await p.waitForTimeout(400)
  assert.equal(await p.locator('#panel[open]').count(),0,'tanpa kunci tidak ada pertanyaan')
  // Kegiatan yang baru selesai memunculkan kabar kado satu kali.
  await p.evaluate(()=>{localStorage.setItem('arkana.ja1.adventure.v1',JSON.stringify({versi:1,episode:{E01:{dibuka:true,tamat:true}},tanda:[],pilihan:{}}));location.hash='#/'})
  await p.waitForSelector('#gift:not([hidden])');assert.equal(await p.textContent('#gift-count'),'1')
  await p.locator('#gift .outline').click();await p.evaluate(()=>{location.hash='#/bahasa'});await p.waitForTimeout(700)
  assert(await p.locator('#gift').isHidden())
  await p.tutup();return 'pita ditarik, mainan digeser, satu kunci untuk satu pintu'
}

async function main(id){
  const p=await buka('#/bonus/'+id,{siap:terbuka});await p.siap()
  // Tombol bahasa langsung mengulang kalimat yang sama dalam bahasa Inggris.
  await p.waitForSelector('.bn-kata:not([hidden]) .bn-lidah');await p.click('.bn-lidah')
  await tunggu('suara Inggris',()=>p.klip.some(k=>/^(bonus|teka)-en-/.test(k)))
  await tunggu(id+' selesai',async()=>{if(!await p.game('jawab'))await p.evaluate(()=>document.querySelector('[data-usai]')?.click());return p.evaluate(()=>!document.querySelector('.bn-tutup').hidden)},100000)
  await p.click('[data-lagi]');await p.waitForTimeout(500)
  assert(await p.locator('.bn-tutup').isHidden())
  await p.tutup();return id
}

async function kisah(id){
  const p=await buka('#/cerita/'+id,{siap:terbuka});await p.siap()
  const langkah=await p.evaluate(()=>document.querySelector('.bn canvas').bonus.game.langkah.length)
  if(id==='C01'){
    await tunggu('cerita Indonesia',()=>p.klip.some(k=>/^cerita-C01/.test(k)))
    await p.locator('.bn button',{hasText:/^ID$/}).last().click()
    await tunggu('cerita Inggris',()=>p.klip.some(k=>/^cerita-en-C01/.test(k)))
  }
  await tunggu(id+' tamat',async()=>{await p.game('lompat');return p.evaluate(()=>!document.querySelector('.bn-tutup').hidden)},60000)
  await p.tutup();return id+' '+langkah
}

/** Babak terakhir set pertama dikerjakan dengan menggeser, lalu "Main lagi" harus membuka set kedua. */
async function pelajaran(id){
  const kunci='arkana.jalur.v1.'+id,p=await buka('#/jelajah/'+id,{siap:{...terbuka,[kunci]:{v:1,state:{babak:5,set:0},done:false,variant:0}}})
  await p.siap();await p.waitForTimeout(2200)
  const kerjakan=async b=>{
    if(id[3]==='K'){
      for(const kata of b[0]){
        const g=(await p.game('letak')).find(x=>x[0]===kata),tuju=await p.game('lok')
        await p.geser(g.slice(1),tuju);await p.waitForTimeout(420)
      }
      await p.waitForSelector('[data-lanjut]',{timeout:9000}).catch(async()=>{throw Error('rangkaian: '+(await p.game('rel')).join(' '))})
      return p.click('[data-lanjut]')
    }
    for(const [i,z] of b[2]){
      await tunggu('giliran benda',async()=>(await p.game('sisa')).some(s=>s[0]===i))
      await p.geser((await p.game('letak'))[i].slice(1),await p.game('tuju',z));await p.waitForTimeout(700)
    }
  }
  await kerjakan(bahasa[id].babak[5])
  await tunggu(id+' tersimpan',()=>p.evaluate(id=>location.hash==='#/tanda/'+id,id),25000)
  const catatan=await p.simpanan(kunci);assert.equal(catatan.state.set,1)
  await p.click('[data-again]');await p.siap();await p.waitForTimeout(1500)
  const layar=id[3]==='K'?(await p.game('letak')).map(x=>x[0]).sort():(await p.game('sisa')).map(x=>x[1])
  const isi=bahasa[id].babak[6];assert.deepEqual(layar,id[3]==='K'?[...isi[0]].sort():isi[2].map(x=>x[1]),id+' set kedua')
  await kerjakan(isi);await tunggu(id+' babak berikutnya',async()=>await p.game('babak')===1,15000)
  await p.tutup();return id
}

/** Semua babak muat di layar: tidak ada gerbong atau benda yang terpotong, dan hurufnya tetap terbaca. */
async function muat(id){
  for(const [l,t] of [[320,568],[844,390]])for(const set of [0,1]){
    const p=await buka('#/jelajah/'+id,{l,t,siap:{...terbuka,['arkana.jalur.v1.'+id]:{v:1,state:{babak:0,set},done:false,variant:0}}});await p.siap()
    for(let n=0;n<6;n++){
      await p.game('buka',n);await p.evaluate(()=>{const M=document.querySelector('.bn canvas').bonus.M;for(let i=0;i<5;i++)M.maju(.3,.3)})
      const letak=await p.game('ukur')
      // Tulisan gerbong belakang tidak boleh tertutup gerbong di depannya.
      if(id[3]==='K')for(const a of letak)for(const b of letak)if(a!==b&&b[3]>a[3]+4){const x=(a[1]+a[2])/2,y=(a[3]+a[4])/2+4;assert(x<b[1]||x>b[2]||y<b[4],`${id} ${l}x${t} set ${set} babak ${n+1}: ${b[0]} menutupi ${a[0]}`)}
      for(const [nama,kiri,kanan,bawah] of letak){
        assert(kiri>-3&&kanan<l+3&&bawah<t+3,`${id} ${l}x${t} set ${set} babak ${n+1}: ${nama} ${[kiri,kanan,bawah].map(Math.round)}`)
        assert(kanan-kiri>=(id[3]==='K'?27:20),`${id} ${l}x${t}: ${nama} terlalu kecil ${Math.round(kanan-kiri)}`)
      }
    }
    await p.tutup()
  }
  return id
}

/** Bahasa disimpan lewat lembar kegiatannya. Halaman dan cerita cukup pernah dibuka sekali. */
async function luring(){
  const p=await buka('#/lembar/B0-K',{siap:terbuka,luring:true}),ke=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.siap()}
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:30000})
  await p.getByRole('button',{name:'Simpan offline'}).click()
  await p.waitForFunction(()=>document.querySelector('[data-download]')?.textContent.includes('Siap tanpa internet'),null,{timeout:40000})
  await ke('#/halaman');await ke('#/cerita/C02')
  const {langkahCerita}=await import('../web/bonus/naskah.mjs'),ujung='/assets/'+langkahCerita('C02').filter(l=>l.clip).at(-1).clip+'.mp3'
  await tunggu('suara cerita tersimpan',()=>p.evaluate(async u=>!!await caches.match(u),ujung),30000)
  await p.context().setOffline(true)
  await p.evaluate(()=>{location.hash='#/jelajah/B0-K'});await p.reload();await p.siap()
  assert(await p.evaluate(async()=>(await fetch('/assets/voices/jalur-B0-K1.mp3')).ok),'suara Bahasa luring')
  await ke('#/halaman');await ke('#/cerita/C02')
  assert(await p.evaluate(async u=>(await fetch(u)).ok,ujung),'suara cerita luring')
  await p.tutup();return 'B0-K, Halaman dan C02 terbuka tanpa jaringan'
}

const bagian={luring:[['luring'],luring],kado:[['kado'],kado],permainan:[permainan.map(p=>p.id),main],cerita:[cerita.map(c=>c.id),kisah],bahasa:[idBahasa,pelajaran],muat:[idBahasa,muat]}
const minta=process.argv.slice(2),antre=(minta.length?minta:Object.keys(bagian)).flatMap(a=>{const [n,isi]=a.split(':');assert(bagian[n],'bagian tidak dikenal: '+n);return (isi?isi.split(','):bagian[n][0]).map(id=>[n,id,bagian[n][1]])})
const gagal=[],hasil={}
await Promise.all([0,1,2].map(async()=>{for(let a;(a=antre.shift());)try{(hasil[a[0]]??=[]).push(await a[2](a[1]))}catch(e){gagal.push(a[0]+':'+a[1]+' '+String(e.message).slice(0,400))}}))
await browser.close();server.close()
for(const [n,h] of Object.entries(hasil))console.log(n+': '+h.join(', '))
if(gagal.length){console.error('GAGAL\n'+gagal.join('\n'));process.exitCode=1}
