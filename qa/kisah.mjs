// Mainkan game Tauhid, Ibadah dan kisah dengan ketukan dan geseran jari sungguhan: node qa/kisah.mjs A atau LAYAR=844x390 node qa/kisah.mjs N3 H3
// LURING=1 menyimpan paketnya dari lembar, memutus jaringan, memuat ulang, lalu memainkannya sampai Tanda.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {createAppServer} from '../server/index.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {jenisTauhid} from '../web/jalur/tauhid-isi.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const [lebar,tinggi]=(process.env.LAYAR||'390x844').split('x').map(Number),luring=!!process.env.LURING,pilih=process.argv.slice(2),galat=[]
const antre=ids.filter(id=>jenisTauhid[id[0]]&&(!pilih.length||pilih.some(p=>id.startsWith(p))))
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),base='http://127.0.0.1:'+server.address().port

async function mainkan(id){
  const p=await browser.newPage({viewport:{width:lebar,height:tinggi},hasTouch:true,isMobile:true,locale:'id-ID',serviceWorkers:luring?'allow':'block'})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>galat.push(id+': '+e.message))
  const cdp=await p.context().newCDPSession(p),sentuh=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const ketuk=async([x,y])=>{await sentuh('touchStart',x,y);await sentuh('touchEnd')}
  const tarik=async([x,y],[a,b])=>{await sentuh('touchStart',x,y);for(const k of [.3,.6,.85,1])await sentuh('touchMove',x+(a-x)*k,y+(b-y)*k);await sentuh('touchEnd')}
  await p.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  if(luring){
    await p.goto(base+'/?uji&mutu=kilat#/lembar/'+id)
    await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    await p.getByRole('button',{name:'Simpan offline'}).tap()
    await p.getByText(/Siap tanpa internet/).waitFor()
    await p.context().setOffline(true)
    await p.reload()
    await p.tap('a[href="#/jelajah/'+id+'"]')
  }else await p.goto(base+'/?uji&mutu=kilat#/jelajah/'+id)
  const siap=()=>p.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.game&&!document.querySelector('.bn-tunggu'))
  await siap()
  const lihat=()=>p.evaluate(()=>{
    const g=document.querySelector('.bn canvas')?.bonus?.game
    if(!g)return null
    const l=g.langkah[g.ke],[dari,ke]=g.tunggu?.arah?.()||[],di=q=>q&&document.elementFromPoint(...q)?.tagName
    return {ke:g.ke,babak:g.langkah.slice(0,g.ke+1).filter(x=>x.jenis==='babak').length,total:g.langkah.length,jenis:l?.jenis,tunggu:!!g.tunggu,dari:dari||null,tuju:ke||null,kena:di(dari),susun:l?.potong?.length,lain:g.tunggu?.lain?.()||null,urut:g.tunggu?.sudah?.(),
      benar:l?.pilihan?.findIndex(x=>x.benar),keliru:l?.pilihan?.findIndex(x=>!x.benar)}
  })
  const mulai=Date.now(),coba=new Map(),salah=new Set(),diminta=new Set()
  let jari=0,s,pulih=false
  for(;Date.now()-mulai<(+process.env.WAKTU||100000);){
    s=await lihat()
    if(!s||s.ke>=s.total)break
    // Keluar di tengah lalu buka lagi: kembali ke awal babak yang sama, bukan dari permulaan.
    if(!pulih&&s.babak>1&&s.tunggu){
      pulih=true;await p.reload();await siap()
      const k=await lihat()
      if(k.babak!==s.babak)galat.push(`${id}: dibuka lagi di babak ${k.babak}, seharusnya ${s.babak}`)
      continue
    }
    if(!s.tunggu){
      if(s.jenis==='kata')await p.evaluate(()=>document.querySelector('.bn canvas').bonus.game.lompat())
      await p.waitForTimeout(40)
      continue
    }
    // Menunggu umpan balik tidak dihitung sebagai percobaan.
    const n=(coba.get(s.ke)||0)+(s.dari||s.susun||s.jenis==='pilih'?1:.05)
    coba.set(s.ke,n)
    if(n>26){galat.push(id+': langkah '+s.ke+' '+s.jenis+' tidak selesai dengan jari '+JSON.stringify([s.dari,s.tuju].map(q=>q?.map(Math.round))));break}
    if(s.jenis==='pilih'){
      const b=k=>p.locator(`.ks-pilih [data-k="${k}"]:not(:disabled)`)
      if(!salah.has(s.ke)){
        salah.add(s.ke)
        await b(s.keliru).tap()
        await p.waitForTimeout(80)
        if((await lihat()).ke!==s.ke)galat.push(id+': jawaban keliru meloloskan langkah '+s.ke)
        await b(s.benar).tap()
      }else await p.evaluate(()=>document.querySelector('.bn canvas').bonus.game.lompat())
      await p.waitForTimeout(150)
    }else if(s.jenis==='susun'){
      for(let k=0;k<s.susun;k++)await p.locator(`.ks-potong [data-k="${k}"]:not(:disabled)`).tap()
      await p.waitForTimeout(1500)
    }else if(!s.dari||(!['ketuk','urut'].includes(s.jenis)&&!s.tuju))await p.waitForTimeout(80)
    else{
      // Benda dan tujuannya harus terlihat, tidak tertutup teks atau tombol.
      if(!diminta.has(s.ke)&&s.kena!=='CANVAS')galat.push(id+': langkah '+s.ke+' '+s.jenis+' tertutup '+s.kena+' di '+s.dari.map(Math.round))
      const luar=q=>q[0]<4||q[1]<4||q[0]>lebar-4||q[1]>tinggi-4
      // Hanya saat pertama diminta: obor N6 memang berjalan keluar layar sesudah diketuk.
      if(!diminta.has(s.ke)&&[s.dari,s.tuju].some(q=>q&&luar(q)))galat.push(id+': langkah '+s.ke+' '+s.jenis+' keluar layar')
      diminta.add(s.ke)
      jari++
      // Urutan yang keliru tidak boleh meloloskan langkahnya.
      if(s.lain&&!salah.has(s.ke)){
        salah.add(s.ke)
        if(s.tuju)await tarik(s.dari,s.lain);else await ketuk(s.lain)
        await p.waitForTimeout(700)
        const k=await lihat()
        if(k.ke!==s.ke||k.urut!==s.urut)galat.push(id+': urutan keliru diterima di langkah '+s.ke)
        continue
      }
      if(s.jenis==='ketuk'||s.jenis==='urut'&&!s.tuju)await ketuk(s.dari)
      else await tarik(s.dari,s.tuju)
      await p.waitForTimeout(s.jenis==='ketuk'?320:s.jenis==='urut'?600:260)
      // Umpan balik pemilahan boleh langsung dilewati anak.
      if(s.jenis==='pilah'){await p.waitForTimeout(500);await p.evaluate(()=>{const g=document.querySelector('.bn canvas').bonus.game;if(g.tunggu&&!g.tunggu.arah()[0])g.lompat()})}
    }
  }
  const tamat=await p.waitForFunction(id=>location.hash==='#/tanda/'+id&&JSON.parse(localStorage.getItem('arkana.jalur.v1.'+id)).done,id,{timeout:15000}).then(()=>true,()=>false)
  if(!tamat)galat.push(id+': belum tamat, berhenti di langkah '+s?.ke+' '+s?.jenis)
  else await p.locator('.th-tanda .th-pesan').waitFor({timeout:8000}).catch(()=>galat.push(id+': kartu Tanda tidak tampil'))
  console.log(tamat?'OK':'GAGAL',id,jari+' gerakan jari,',Math.round((Date.now()-mulai)/1000)+' detik')
  await p.close()
}
try{await Promise.all([0,1,2].map(async()=>{for(let id;(id=antre.shift());)await mainkan(id)}))}
finally{await browser.close();server.close()}
for(const g of new Set(galat))console.error(g)
console.log(galat.length?'Gagal':'Lulus',lebar+'x'+tinggi+(luring?' luring':''))
if(galat.length)process.exitCode=1
