// Memindahkan benda di meja IPA dan Tauhid dengan jari, lalu mencocokkan hasilnya dengan aturan kegiatannya.
// Tiap langkah dibuka lewat catatan tersimpan. Pakai: node qa/geser.mjs S0 S1 … T (tanpa pilihan: semua).
// LAYAR=320x568 memilih ukuran layar lain.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {lesson} from '../web/jalur/lab-model.mjs'
import {labIds} from '../web/jalur/progres.mjs'
import {awal,langkah} from '../web/jalur/bengkel-model.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const pilih=process.argv.slice(2),masuk=id=>!pilih.length||pilih.some(x=>id.startsWith(x))
const server=createAppServer({publicOrigin:''})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--autoplay-policy=no-user-gesture-required']})
const galat=[],[lebar,tinggi]=(process.env.LAYAR||'390x844').split('x').map(Number)

const beres=t=>t.kind==='trial'?t.goals:t.kind==='order'?t.options.map((_,i)=>i):[t.answer??0]
const tugas=[]
// Suara guru sedang berbunyi: geseran pertama melewatinya, lalu langsung bekerja.
if(!pilih.length||pilih.includes('suara'))for(const id of ['S0-F','T0','T5'])tugas.push({id,nama:'suara '+id,suara:true,catatan:id[0]==='T'?awal(id,0):{version:1,step:0,params:[0],history:[],selected:[],guide:0,help:0,revisions:0,ready:false}})
// Satu langkah untuk tiap alat, ditambah satu kartu urutan pendek dan satu yang panjang.
const alat=new Set()
for(const id of Array.from({length:7},(_,g)=>labIds(g)).flat()){
  const steps=lesson(id)
  steps.forEach((t,i)=>{
    const nama=t.kind==='trial'?t.tool:t.kind==='order'&&!t.art?'urut'+(t.options.length>3):''
    if(!nama||alat.has(nama))return
    alat.add(nama)
    if(masuk(id))tugas.push({id,nama:id+' '+i+' '+nama,catatan:{version:1,step:i,params:t.kind==='trial'?t.start||t.knobs.map(()=>0):[],history:steps.slice(0,i).map(beres),selected:[],guide:0,help:0,revisions:0,ready:false}})
  })
}
for(const x of ['T0-0','T0-1','T1-0','T1-1','T1-1:buka','T2-0','T2-1','T3-0','T3-0:cap,cap-dermaga','T3-0:cap,cap-dermaga,peta1','T3-1','T3-2','T3-2:sorot','T4-0','T4-1','T4-1:arsip,ukur','T5-0','T5-0:panel','T5-1','T6-0','T6-0:tanda,bekal,rute1','T6-1:ukur','T6-2:izin']){
  const [pos,aksi='']=x.split(':'),id=pos.slice(0,2),s=awal(id,0)
  s.tahap=+pos[3]
  if(x==='T0-1')s.cerat=-1
  if(masuk(id))tugas.push({id,nama:x,catatan:aksi.split(',').filter(Boolean).reduce((s,a)=>langkah(s,a),s)})
}

/** Keadaan yang seharusnya tersimpan setelah tombol-tombol itu ditekan. */
function harapan(id,s,semua){
  if(id[0]==='T')return semua.reduce((s,a)=>langkah(s,a)||s,s)
  const h={params:s.params.slice(),selected:s.selected.length,ulang:s.revisions+1}
  for(const a of semua){
    const [op,i,j]=a.split('-')
    if(op==='set')h.params[i]=+j
    else{h.selected++;if(op==='choice'&&h.params.length)h.params=[+i]}
  }
  return h
}
const cocok=(id,s,h)=>id[0]==='T'?JSON.stringify({...s,bantuan:0})===JSON.stringify({...h,bantuan:0}):
  JSON.stringify(s.params)===JSON.stringify(h.params)&&(s.selected.length===h.selected||s.revisions===h.ulang)

async function buka(){
  const p=await browser.newPage({viewport:{width:lebar,height:tinggi},hasTouch:true,isMobile:true,locale:'id-ID',serviceWorkers:'block'})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>galat.push(e.message))
  const cdp=await p.context().newCDPSession(p),sentuh=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const tarik=async([x,y],[a,b])=>{
    await sentuh('touchStart',x,y)
    // Tujuan yang sama dengan tempatnya sekarang: angkat dulu, lalu kembalikan.
    if(Math.hypot(a-x,b-y)<14)await sentuh('touchMove',x+(x>lebar/2?-44:44),y)
    for(const k of [.4,.8,1])await sentuh('touchMove',x+(a-x)*k,y+(b-y)*k)
    await sentuh('touchEnd')
  }
  // Letak benda sesudah gerakan masuknya selesai.
  const letak=async()=>{
    let lama
    for(let i=0;i<60;i++){
      const kini=await p.evaluate(()=>document.querySelector('.jl-tiga').geser()),n=JSON.stringify(kini,(_,x)=>typeof x==='number'?Math.round(x):x)
      if(n===lama)return kini
      lama=n
      await p.waitForTimeout(120)
    }
    return p.evaluate(()=>document.querySelector('.jl-tiga').geser())
  }
  await p.goto(base+'/assets/mark.svg')
  for(let t;(t=tugas.shift());){
    const {id,nama,catatan,suara=false}=t,baca=()=>p.evaluate(id=>JSON.parse(localStorage.getItem('arkana.jalur.v1.'+id)).state,id)
    await p.evaluate(([id,state,teacher])=>{
      localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher,effects:false}))
      localStorage.setItem('arkana.jalur.v1.'+id,JSON.stringify({v:1,state,done:false,variant:0}))
    },[id,suara?undefined:catatan,suara])
    await p.goto(base+'/?uji&mutu=kilat&_='+Math.random()+'#/jelajah/'+id)
    await p.waitForSelector('.jl-tiga[data-siap]')
    const lewati=p.locator('[data-skip]:not([hidden])')
    if(suara){
      await lewati.waitFor()
      const [g]=await letak(),s=catatan,{aksi,ke}=g.tempat[0]
      assert.ok(await lewati.count(),nama+': suara sudah selesai sebelum diuji')
      await tarik(g.dari,ke)
      await p.waitForFunction(([id,lama])=>JSON.stringify(JSON.parse(localStorage.getItem('arkana.jalur.v1.'+id)).state)!==lama,[id,JSON.stringify(await baca())])
      const h=harapan(id,s,aksi),baru=await baca()
      if(!cocok(id,baru,h))galat.push(nama+': '+aksi+' menghasilkan '+JSON.stringify(baru).slice(0,260))
      console.log('OK',nama,aksi.join())
      await p.goto(base+'/assets/mark.svg')
      continue
    }
    if(await lewati.count())await lewati.click().catch(()=>{})
    const sudah=new Set()
    let kali=0
    const cacat=galat.length
    // Geseran pendek, lebih jauh dari ketukan tetapi belum separuh jalan: benda pulang dan catatan tidak berubah.
    const mula=await letak(),s0=JSON.stringify(await baca())
    assert.ok(mula.length,nama+': tidak ada benda yang bisa digeser')
    const [{dari:[ax,ay],tempat:[{ke:[bx,by]}]}]=mula,jauh=Math.hypot(bx-ax,by-ay)
    if(jauh<4||jauh>30){
      const k=jauh<4?0:13/jauh
      await sentuh('touchStart',ax,ay)
      await sentuh('touchMove',k?ax+(bx-ax)*k:ax-13,k?ay+(by-ay)*k:ay)
      await sentuh('touchEnd')
      await p.waitForTimeout(450)
      assert.equal(JSON.stringify(await baca()),s0,nama+': berubah tanpa mencapai tujuan')
      const pulang=(await letak())[0]
      assert.ok(Math.hypot(pulang.dari[0]-ax,pulang.dari[1]-ay)<4,nama+': benda tidak pulang')
    }
    for(;kali<12;kali++){
      const kini=await letak(),q=kini.flatMap(g=>g.tempat.map(k=>({...k,dari:g.dari}))).findLast(k=>!sudah.has(k.aksi.join()))
      if(!q)break
      sudah.add(q.aksi.join())
      const s=await baca(),h=harapan(id,s,q.aksi)
      if(!await p.evaluate(q=>document.elementFromPoint(...q)?.matches('.jl-tiga'),q.dari))galat.push(nama+': '+q.aksi+' tertutup di '+q.dari.map(Math.round))
      await tarik(q.dari,q.ke)
      let baru
      for(let i=0;i<40;i++){baru=await baca();if(cocok(id,baru,h))break;await p.waitForTimeout(100)}
      if(!cocok(id,baru,h)){
        if(process.env.QA_GESER)await p.screenshot({path:process.env.QA_GESER+'/'+nama.replace(/\W+/g,'_')+'.png'})
        galat.push(nama+': '+q.aksi+' dari '+q.dari.map(Math.round)+' ke '+q.ke.map(Math.round)+' menghasilkan '+JSON.stringify(baru).slice(0,260))
      }
      if(id[0]==='T'?baru.beres:baru.ready&&nama.includes('urut'))break
    }
    console.log(galat.length>cacat?'GAGAL':'OK',nama,kali,[...sudah].join(' | '))
    await p.goto(base+'/assets/mark.svg')
  }
}
try{
  await Promise.all([buka(),buka()])
  assert.deepEqual(galat,[])
}finally{
  await browser.close()
  server.close()
}
