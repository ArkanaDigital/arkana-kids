// Potret dan uji main game Main bebas di dunia 3D.
// node qa/bebas.mjs <laut|laut,pasar|semua> <rupa|main> [jenjang=2|0,3,6] [misi=1|1,2,3] [l=390] [t=844] [mutu=sedang] [polos=1] [diam=1] [hidup=1] [keluar=folder]
//   rupa : potret awal, sesudah beberapa langkah dan sesudah selesai, lengkap dengan beban gambarnya
//   hidup=1 menjalankan putaran gambar yang sebenarnya. Tanpanya waktu dimajukan sendiri supaya ujinya cepat.
//   main : selesaikan misi dengan seretan dan ketukan sungguhan, ganti 2D dan wajah, buka tanda, lalu lanjut ke misi berikutnya
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
export const semua=['laut','angkasa','pasar','kereta','ingatan','kastel','timbang','pola']
const [,,mana='semua',cara='rupa',...sisa]=process.argv,o={jenjang:2,misi:1,l:390,t:844,mutu:cara==='main'?'kilat':'sedang',keluar:fileURLToPath(new URL('../test-results/bebas',import.meta.url)),...Object.fromEntries(sisa.map(x=>x.split('=')))}
const daftar=mana==='semua'?semua:mana.split(','),masalah=[],angka=x=>String(x).split(',').map(Number)
mkdirSync(o.keluar,{recursive:true})
const app=createAppServer({publicOrigin:''})
await new Promise(r=>app.listen(0,'127.0.0.1',r))
const asal='http://127.0.0.1:'+app.address().port
const peramban=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})

async function buka(game,g,n){
  const c=await peramban.newContext({viewport:{width:+o.l,height:+o.t},deviceScaleFactor:1,serviceWorkers:'block',locale:'id-ID',reducedMotion:o.diam?'reduce':'no-preference'}),p=await c.newPage()
  const catat=m=>{masalah.push(`${game} ${g}/${n}: ${m}`);console.log('  galat',m)}
  p.on('pageerror',e=>catat(e.message))
  p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|GL Driver Message|WebGL-|Service Worker/i.test(m.text()))catat(m.text().slice(0,400))})
  if(o.polos)await p.addInitScript(()=>localStorage.setItem('arkana.ja1.faces.v1','off'))
  p.setDefaultTimeout(9000)
  await p.goto(`${asal}/?uji&mutu=${o.mutu}${o.hidup?'':'&henti'}${o.arah!==undefined?'&arah='+o.arah:''}#/main/${game}/${g}/${n}`)
  await p.waitForFunction(()=>document.querySelector('#arcade')?.dataset.dunia==='siap',null,{timeout:45000}).catch(()=>catat('dunia 3D tidak siap'))
  return {c,p,catat}
}
/** Langkah penyelesaian dihitung dari aturan misi yang sama, lewat contoh tingkat tiga. */
const petunjuk=async(p,game)=>{
  for(let i=0;i<3;i++)await p.click('.arc-hint')
  const ke=await p.evaluate(()=>({dari:document.querySelector('.show-from')?.dataset.piece,ke:document.querySelector('.show-to')?.dataset.piece}))
  return game==='laut'?ke.ke:ke.dari||ke.ke
}
const maju=(p,d)=>p.evaluate(d=>globalThis.panggung?.maju(d),d)
const siap=(p,catat)=>p.waitForFunction(()=>document.querySelector('#arcade')?.dataset.dunia==='siap'&&!!globalThis.panggung,null,{timeout:45000}).catch(()=>catat('dunia 3D tidak siap'))
const menang=p=>p.evaluate(()=>document.querySelector('#score').classList.contains('win'))
const pusat=(p,id)=>p.evaluate(id=>{const r=document.querySelector(`[data-piece="${id}"]`).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,kena:document.elementFromPoint(x,y)?.closest('[data-piece]')?.dataset.piece===id}},id)
/** Satu misi sampai selesai. Langkah ganjil diseret bila contohnya punya asal dan tujuan, sisanya diketuk. */
async function selesaikan(p,game,catat){
  let n=0
  while(n<60&&!await menang(p)){
    // Petunjuk dibuka lewat DOM. Tombolnya sendiri sudah diuji di qa/arena.mjs.
    await p.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('.arc-hint').click()})
    const c=await p.evaluate(()=>({dari:document.querySelector('.show-from')?.dataset.piece,ke:document.querySelector('.show-to')?.dataset.piece}))
    const id=game==='laut'?c.ke:c.dari||c.ke
    if(!id){catat('petunjuk tidak menunjuk benda');break}
    const skor=await p.textContent('#score'),a=await pusat(p,c.dari||id),b=c.ke&&await pusat(p,c.ke)
    if(!a.kena&&!(c.dari&&await p.evaluate(id=>document.querySelector(`[data-piece="${id}"]`).disabled,c.dari)))catat(`titik tengah ${c.dari||id} tertutup`)
    if(c.dari&&b&&n%2===0){
      await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move((a.x+b.x)/2,(a.y+b.y)/2,{steps:3});await p.mouse.move(b.x,b.y,{steps:3});await p.mouse.up()
    }else{const q=await pusat(p,id);await p.mouse.click(q.x,q.y)}
    n++
    await maju(p,.3)
    if(await p.textContent('#score')===skor&&!await menang(p)&&n%2===1&&c.dari&&b){
      // Permainan ini tidak memakai seretan untuk langkah itu. Ketuk saja.
      await p.evaluate(id=>document.querySelector(`[data-piece="${id}"]:enabled`)?.click(),id)
    }
  }
  if(!await menang(p))catat(`tidak selesai sesudah ${n} langkah`)
  return n
}

try{
  for(const game of daftar)for(const g of angka(o.jenjang))for(const n of angka(o.misi)){
    const saat=Date.now(),{c,p,catat}=await buka(game,g,n)
    if(cara==='main'){
      const mulai=Date.now(),muat=mulai-saat,langkah=await selesaikan(p,game,catat)
      await p.click('.mode')
      if(await p.evaluate(()=>document.querySelector('#arcade').dataset.dunia||document.querySelector('.stage').dataset.mode!=='2d'))catat('tampilan 2D tidak mengganti dunia')
      await p.click('.mode')
      if(await p.evaluate(()=>document.querySelector('#arcade').dataset.dunia!=='siap'))catat('dunia tidak kembali dari 2D')
      const muka=()=>p.evaluate(()=>[...panggung.pajangan().values()].filter(b=>b.muka?.g.visible).length)
      const ada=await muka();await p.click('#arcade [data-action=faces]');const tanpa=await muka();await p.click('#arcade [data-action=faces]')
      if(!ada||tanpa||await muka()!==ada)catat(`sakelar wajah: ${ada} → ${tanpa}`)
      await p.click('.arc-sign');await p.waitForSelector('#panel[open] .pt-ayat')
      await p.keyboard.press('Escape')
      const lanjut=await p.evaluate(()=>{globalThis.kanvasLama=document.querySelector('.arc-dunia');return document.querySelector('.arc-next').textContent})
      if(n<5){
        await p.click('.arc-next')
        await p.waitForFunction(n=>document.querySelector('.game-steps [aria-current]')?.dataset.mission===String(n),n+1)
        await siap(p,catat)
        if(!await p.evaluate(()=>document.querySelector('.arc-dunia')===globalThis.kanvasLama))catat('dunia dimuat ulang di misi berikutnya')
        if(await menang(p))catat('misi berikutnya langsung selesai')
      }
      await p.click('.game-head .back');await p.waitForSelector('.lobby,.peta,#peta',{timeout:9000}).catch(()=>catat('tidak kembali ke arena'))
      if(await p.evaluate(()=>!!document.querySelector('.arc-dunia')))catat('kanvas tertinggal')
      console.log(game,g,n,`${langkah} langkah`,lanjut,`muat ${(muat/1000).toFixed(1)} main ${((Date.now()-mulai)/1000).toFixed(1)} detik`)
    }
    if(cara==='rupa'){
      await maju(p,1)
      await p.screenshot({path:`${o.keluar}/${game}-${g}-${n}-a.png`})
      let ketuk=0
      while(ketuk<40&&!await p.evaluate(()=>document.querySelector('#score').classList.contains('win'))){
        const id=await petunjuk(p,game)
        if(!id){catat('petunjuk tidak menunjuk benda');break}
        await p.evaluate(id=>document.querySelector(`[data-piece="${id}"]`).click(),id)
        ketuk++
        if(ketuk===2){await maju(p,.4);await p.screenshot({path:`${o.keluar}/${game}-${g}-${n}-b.png`})}
        await maju(p,1.6)
      }
      await maju(p,1.2)
      await p.screenshot({path:`${o.keluar}/${game}-${g}-${n}-c.png`})
      const s=await p.evaluate(()=>globalThis.panggung?.statistik())
      console.log(game,`${ketuk} ketukan`,s&&`${s.panggilan} panggilan ${Math.round(s.segitiga/1000)}k segitiga ${s.lebar}×${s.tinggi} program ${s.program}`)
    }
    await c.close()
  }
}finally{await peramban.close();app.close()}
if(masalah.length){console.log(`${masalah.length} masalah`);process.exitCode=1}
