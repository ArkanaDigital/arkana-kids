// Mainkan game Ruang & Bentuk dan IPA lanjutan dengan jari sungguhan: node qa/karya.mjs R atau LAYAR=844x390 node qa/karya.mjs R3
// CARA=ketuk memakai ketuk barang lalu ketuk tempat. LURING=1 menyimpan paket lalu memutus jaringan. POTRET=folder menyimpan gambar tiap soal.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {createAppServer} from '../server/index.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {karya,labKila} from '../web/jalur/karya-isi.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const [lebar,tinggi]=(process.env.LAYAR||'390x844').split('x').map(Number),luring=!!process.env.LURING,caraKetuk=process.env.CARA==='ketuk',potret=process.env.POTRET,pilih=process.argv.slice(2),galat=[]
galat.push=g=>{if(!galat.includes(g)){console.error(g);galat[galat.length]=g}}
const antre=ids.filter(id=>karya[id]&&!labKila(id)&&(!pilih.length||pilih.some(p=>id.startsWith(p))))
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),base='http://127.0.0.1:'+server.address().port,bulat=q=>q?.map(Math.round)

async function mainkan(id){
  const p=await browser.newPage({viewport:{width:lebar,height:tinggi},hasTouch:true,isMobile:true,locale:'id-ID',serviceWorkers:luring?'allow':'block'})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>galat.push(id+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load/.test(m.text()))galat.push(id+': '+m.text())})
  const cdp=await p.context().newCDPSession(p),sentuh=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const ketuk=async([x,y])=>{await sentuh('touchStart',x,y);await sentuh('touchEnd')}
  const tarik=async([x,y],[a,b])=>{await sentuh('touchStart',x,y);for(const k of [.15,.3,.45,.6,.75,.9,1])await sentuh('touchMove',x+(a-x)*k,y+(b-y)*k);await sentuh('touchEnd')}
  await p.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  const url=base+`/?uji&mutu=${potret?'hemat':'kilat&laju=5'}#/jelajah/`+id,siap=()=>p.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.game&&!document.querySelector('.bn-tunggu'),null,{timeout:60000})
  if(luring){
    await p.goto(base+'/?uji&mutu=kilat&laju=5#/lembar/'+id)
    await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    await p.getByRole('button',{name:'Simpan offline'}).tap()
    await p.getByText(/Siap tanpa internet/).waitFor()
    await p.context().setOffline(true)
    await p.reload()
    await p.tap('a[href="#/jelajah/'+id+'"]')
  }else await p.goto(url)
  await siap()
  const lihat=()=>p.evaluate(()=>{
    const g=document.querySelector('.bn canvas')?.bonus?.game
    if(!g)return null
    const l=g.langkah(),di=q=>{const e=q&&document.elementFromPoint(...q);return e&&(e.closest('button')?'TOMBOL':e.tagName)}
    return {ke:g.ke,total:g.total,langkah:l,kena:di(l?.dari),tuju:di(l?.ke),babak:g.semua[g.ke]?.k}
  })
  if(process.env.SOAL){await p.evaluate(([id,soal])=>localStorage.setItem('arkana.jalur.v1.'+id,JSON.stringify({v:1,state:{soal:+soal},done:false,variant:0})),[id,process.env.SOAL]);await p.reload();await siap()}
  const keliru=()=>p.evaluate(()=>document.querySelector('.bn canvas')?.bonus?.game.keliru())
  const mulai=Date.now(),batasWaktu=+process.env.WAKTU||160000,sudahSalah=new Set(),coba=new Map(),difoto=new Set()
  let jari=0,s,pulih=!!luring||!!potret,salahDicoba=0
  for(;Date.now()-mulai<batasWaktu;){
    s=await lihat()
    if(!s||s.ke>=s.total)break
    const l=s.langkah
    if(potret&&l&&!difoto.has(s.ke)){difoto.add(s.ke);await p.waitForTimeout(1900);await p.screenshot({path:`${potret}/${id}-${String(s.ke).padStart(2,'0')}-${lebar}.png`});continue}
    if(!l){await p.waitForTimeout(40);continue}
    // Keluar di tengah lalu buka lagi: harus kembali ke soal yang sama.
    if(!pulih&&s.ke>=Math.floor(s.total/2)){
      pulih=true;await p.reload();await siap()
      const k=(await lihat()).ke
      if(k!==s.ke)galat.push(`${id}: dibuka lagi di soal ${k}, seharusnya ${s.ke}`)
      continue
    }
    const n=(coba.get(s.ke)||0)+1;coba.set(s.ke,n)
    if(n>24){galat.push(`${id}: soal ${s.ke} tidak selesai dengan jari ${JSON.stringify([bulat(l.dari),bulat(l.ke),l.tombol])}`);break}
    if(!sudahSalah.has(s.ke)&&!potret){
      const w=await keliru()
      if(w){
        sudahSalah.add(s.ke);salahDicoba++
        if(w.ke&&!w.tombol)await tarik(w.dari,w.ke);else await ketuk(w.dari)
        await p.waitForTimeout(450)
        if((await lihat())?.ke!==s.ke)galat.push(`${id}: jawaban keliru meloloskan soal ${s.ke}`)
        continue
      }
    }
    if(n===1||n===2){
      if(s.kena!==(l.tombol?'TOMBOL':'CANVAS'))galat.push(`${id}: soal ${s.ke} tertutup ${s.kena} di ${bulat(l.dari)}`)
      if(l.ke&&s.tuju!=='CANVAS')galat.push(`${id}: tujuan soal ${s.ke} tertutup ${s.tuju} di ${bulat(l.ke)}`)
    }
    jari++;if(process.env.RINCI)console.log(id,s.ke,((Date.now()-mulai)/1000).toFixed(1),l.tombol||JSON.stringify([bulat(l.dari),bulat(l.ke)]))
    if(l.tombol||!l.ke)await ketuk(l.dari)
    else if(caraKetuk&&n<4){await ketuk(l.dari);await p.waitForTimeout(120);await ketuk(l.ke)}
    else await tarik(l.dari,l.ke)
    await p.waitForTimeout(l.tombol?120:240)
  }
  const tamat=await p.waitForFunction(id=>location.hash==='#/tanda/'+id&&JSON.parse(localStorage.getItem('arkana.jalur.v1.'+id)).done,id,{timeout:s?.ke>=s?.total||!s?9000:10}).then(()=>true,()=>false)
  if(!tamat)galat.push(id+': belum tamat, berhenti di soal '+s?.ke)
  else await p.locator('.th-tanda .th-pesan').waitFor({timeout:8000}).catch(()=>galat.push(id+': kartu Tanda tidak tampil'))
  console.log(tamat?'OK':'GAGAL',id,jari+' gerakan jari,',salahDicoba+' jawaban keliru dicoba,',Math.round((Date.now()-mulai)/1000)+' detik')
  await p.close()
}
try{await Promise.all([0,1,2].map(async()=>{for(let id;(id=antre.shift());)await mainkan(id)}))}
finally{await browser.close();server.close()}
console.log(galat.length?'Gagal':'Lulus',lebar+'x'+tinggi+(caraKetuk?' ketuk':'')+(luring?' luring':''))
if(galat.length)process.exitCode=1
