// Mainkan Lab Kila dengan jari sungguhan: node qa/coba.mjs, node qa/coba.mjs X2 Y5, atau LAYAR=844x390 node qa/coba.mjs X.
// Tiap misi dikerjakan dengan tombol, tuas dan geseran yang sama seperti anak, lalu semua benda dibuka dekat dan di kaca pembesar.
// LURING=1 menyimpan paket lalu memutus jaringan. POTRET=folder menyimpan gambar misi, benda, dan kacanya.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {createAppServer} from '../server/index.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {labKila} from '../web/jalur/karya-isi.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const [lebar,tinggi]=(process.env.LAYAR||'390x844').split('x').map(Number),luring=!!process.env.LURING,potret=process.env.POTRET,pilih=process.argv.slice(2),galat=[]
const catat=g=>{if(!galat.includes(g)){console.error(g);galat.push(g)}}
if(potret)mkdirSync(potret,{recursive:true})
const antre=ids.filter(id=>labKila(id)&&(!pilih.length||pilih.some(p=>id.startsWith(p))))
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),base='http://127.0.0.1:'+server.address().port,bulat=q=>q?.map(Math.round)

async function mainkan(id){
  const p=await browser.newPage({viewport:{width:lebar,height:tinggi},hasTouch:true,isMobile:true,locale:'id-ID',serviceWorkers:luring?'allow':'block'})
  p.setDefaultTimeout(40000)
  p.on('pageerror',e=>catat(id+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load/.test(m.text()))catat(id+': '+m.text())})
  const cdp=await p.context().newCDPSession(p),sentuh=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:/End|Cancel/.test(type)?[]:[{x,y}]})
  const ketuk=async([x,y])=>{await sentuh('touchStart',x,y);await sentuh('touchEnd')}
  const tarik=async([x,y],[a,b])=>{await sentuh('touchStart',x,y);for(const k of [.12,.25,.4,.55,.7,.85,1])await sentuh('touchMove',x+(a-x)*k,y+(b-y)*k);await sentuh('touchEnd')}
  await p.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  const siap=()=>p.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.lab&&!document.querySelector('.bn-tunggu'),null,{timeout:80000})
  if(luring){
    await p.goto(base+'/?uji&mutu=kilat&laju=5#/lembar/'+id)
    await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    await p.getByRole('button',{name:'Simpan offline'}).tap()
    await p.getByText(/Siap tanpa internet/).waitFor()
    await p.context().setOffline(true);await p.reload();await p.tap('a[href="#/jelajah/'+id+'"]')
  }else await p.goto(base+`/?uji&mutu=${potret?'hemat':'kilat&laju=5'}#/jelajah/`+id)
  await siap()
  const lihat=()=>p.evaluate(()=>{
    const g=document.querySelector('.bn canvas')?.bonus?.lab
    if(!g)return null
    const l=g.langkah(),di=q=>{const e=q&&document.elementFromPoint(...q);return e&&(e.closest('button')?'TOMBOL '+(e.closest('button').getAttribute('aria-label')||e.closest('button').textContent.trim()):e.tagName)}
    const luar=document.querySelector('.cb-bawah').getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getTiming().iterations<99)?[]:[...document.querySelectorAll('.cb-bawah button,.cb-bawah input')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect()).filter(r=>r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)
    return {ke:g.ke,total:g.total,bebas:g.bebas,langkah:l,kena:di(l?.dari),tuju:di(l?.ke),luar:luar.length}
  })
  const mulai=Date.now(),batas=+process.env.WAKTU||150000,coba=new Map(),difoto=new Set()
  let s,jari=0,tunda=0,batal=false,pulih=luring||!!potret
  while(Date.now()-mulai<batas){
    s=await lihat()
    if(!s||s.bebas)break
    const l=s.langkah
    if(s.luar)catat(`${id}: ${s.luar} tombol keluar layar di misi ${s.ke+1}`)
    // Tombol yang masih bergerak masuk dari bawah layar ditunggu dulu.
    if(!l||l.dari[1]>tinggi-2){await p.waitForTimeout(60);continue}
    if(potret&&!difoto.has(s.ke+l.jenis)){difoto.add(s.ke+l.jenis);await p.waitForTimeout(900);await p.screenshot({path:`${potret}/${id}-m${s.ke+1}-${l.jenis}-${lebar}.png`});continue}
    if(!pulih&&s.ke===s.total-1){
      pulih=true;await p.reload();await siap()
      const k=(await lihat()).ke
      if(k!==s.ke)catat(`${id}: dibuka lagi di misi ${k+1}, seharusnya ${s.ke+1}`)
      continue
    }
    // Kamera mungkin masih bergerak pulang; lihat sekali lagi sebelum menilai bendanya tertutup.
    const bisa=l.jenis==='seret'?s.kena==='CANVAS'&&s.tuju==='CANVAS':/^TOMBOL|^INPUT/.test(s.kena)||l.halus&&s.kena==='CANVAS'
    if(!bisa&&tunda++<2){await p.waitForTimeout(350);continue}
    tunda=0
    const n=(coba.get(s.ke)||0)+1;coba.set(s.ke,n)
    if(n>60){catat(`${id}: misi ${s.ke+1} tidak selesai, langkah ${JSON.stringify({...l,dari:bulat(l.dari),ke:bulat(l.ke)})}`);break}
    if(l.jenis==='seret'){if(s.kena!=='CANVAS')catat(`${id}: misi ${s.ke+1} benda tertutup ${s.kena} di ${bulat(l.dari)}`);if(s.tuju!=='CANVAS')catat(`${id}: misi ${s.ke+1} tujuan tertutup ${s.tuju} di ${bulat(l.ke)}`)}
    else if(!bisa)catat(`${id}: misi ${s.ke+1} tombol tertutup ${s.kena} di ${bulat(l.dari)}`)
    jari++;if(process.env.RINCI)console.log(id,s.ke+1,((Date.now()-mulai)/1000).toFixed(1),l.jenis,bulat(l.dari),l.ke?bulat(l.ke):'')
    // Sentuhan pertama dibatalkan di tengah jalan, seperti saat ada notifikasi. Misinya harus tetap bisa diselesaikan.
    if(l.jenis==='seret'&&!batal){batal=true;await sentuh('touchStart',...l.dari);for(const k of [.3,.6,.9])await sentuh('touchMove',l.dari[0]+(l.ke[0]-l.dari[0])*k,l.dari[1]+(l.ke[1]-l.dari[1])*k);await sentuh('touchCancel');await p.waitForTimeout(400);continue}
    if(l.ke)await tarik(l.dari,l.ke)
    else if(l.jenis==='tahan'){await sentuh('touchStart',...l.dari);await p.waitForTimeout(l.lama||700);await sentuh('touchEnd')}
    else await ketuk(l.dari)
    await p.waitForTimeout(130)
  }
  if(!s?.bebas){catat(`${id}: berhenti di misi ${s?.ke+1} dari ${s?.total}`);await p.close();return}
  const misi=((Date.now()-mulai)/1000).toFixed(1)
  // Setiap benda: dekat, kaca pembesar, kembali.
  const kode=await p.evaluate(()=>Object.keys(document.querySelector('.bn canvas').bonus.lab.S.benda))
  for(const k of kode){
    const pin=p.locator(`.cb-pin[data-benda="${k}"]`)
    if(await pin.isVisible())await pin.evaluate(e=>e.click());else await p.evaluate(k=>document.querySelector('.bn canvas').bonus.lab.lihat(k),k)
    await p.waitForTimeout(potret?1300:160)
    if(potret)await p.screenshot({path:`${potret}/${id}-${k}-1-${lebar}.png`})
    await p.tap('[data-dalam]');await p.waitForTimeout(potret?1200:160)
    const buka=await p.evaluate(()=>document.querySelector('.bn canvas').bonus.lab.P.lensa.terbuka&&document.querySelector('.bn').scrollWidth<=innerWidth)
    if(!buka)catat(`${id}: kaca ${k} tidak terbuka`)
    if(potret)await p.screenshot({path:`${potret}/${id}-${k}-2-${lebar}.png`})
    await p.tap('[data-kembali]');await p.waitForTimeout(60)
  }
  const berat=await p.evaluate(()=>{const s=document.querySelector('.bn canvas').bonus.M.statistik();return [s.panggilan,s.segitiga]})
  await p.tap('[data-lanjut]')
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem('arkana.jalur.v1.'+id)||'{}').done,id).catch(()=>catat(id+': tidak tercatat selesai'))
  console.log(`${id} ${lebar}x${tinggi}: selesai, ${jari} gerakan, misi ${misi} detik, ${kode.length} benda, ${berat[0]} gambar ${Math.round(berat[1]/1000)}k segitiga`)
  await p.close()
}
const ambil=async()=>{for(let id;(id=antre.shift());)await mainkan(id).catch(e=>catat(id+': '+e.message.split('\n')[0]))}
await Promise.all(Array.from({length:Math.min(+process.env.JALUR||2,antre.length)},ambil))
await browser.close();server.close()
if(galat.length){console.error(galat.length+' galat');process.exit(1)}
console.log('Semua Lab Kila lulus')
