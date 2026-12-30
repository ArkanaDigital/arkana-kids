// Uji peramban peta orbit Arena 3D: tujuh planet, tiga halaman Main bebas, satu jari, papan ketik, jurnal, tanpa
// WebGL, konteks hilang, dan pembersihan. Potretnya dikumpulkan di test-results/peta/lembar.jpg.
// node qa/peta.mjs [dunia|datar|cerita]
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdir,readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const bagian=process.argv[2]||'semua',keluar=new URL('../test-results/peta/',import.meta.url).pathname
const kecil=[[390,844],[844,390],[320,568],[568,320]],besar=[[820,1180],[1366,768]]
// Keadaan tiap jenjang: t tamat, b berjalan, s siap, titik terkunci. Jenjang 3 seperti anak yang baru datang.
const kemajuan=['ttbs..','ts....','tttttt','s.....','tttts.','tttb..','tttttt']
const isi={versi:1,episode:{},tanda:[],pilihan:{},terakhir:null}
kemajuan.forEach((s,g)=>[...s].forEach((k,i)=>{if(k!=='.')isi.episode['E'+String(g*6+i+1).padStart(2,'0')]={dibuka:true,tamat:k==='t',kali:k==='t'?1:0,titik:k==='b'?{langkah:2,varian:0,keadaan:{},tempat:null}:null,pada:1}}))

await mkdir(keluar,{recursive:true})
const server=createAppServer({publicOrigin:''})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const asal='http://127.0.0.1:'+server.address().port,salah=[],angka={}
const buka=(...args)=>chromium.launch({executablePath:process.env.CHROMIUM_PATH?resolve(process.env.CHROMIUM_PATH):undefined,args})
async function halamanBaru(b,{galat=true}={}){
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,locale:'id-ID',serviceWorkers:'block'}),p=await c.newPage()
  // Kabar kado diuji di qa/bonus.mjs. Di sini petanya yang diperiksa.
  await c.addInitScript(()=>localStorage.setItem('arkana.hadiah.v1',JSON.stringify({v:1,dibuka:0,pintu:[],letak:[],lihat:144,malam:false,kenal:[]})))
  await c.addInitScript(s=>{if(!localStorage.getItem('arkana.ja1.adventure.v1'))localStorage.setItem('arkana.ja1.adventure.v1',s)},JSON.stringify(isi))
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>salah.push('pageerror '+e.message))
  if(galat)p.on('console',m=>{if(m.type()==='error')salah.push('console '+m.text().slice(0,300))})
  return p
}
/** Semua yang bisa diketuk: cukup besar, di dalam layar, tidak tertutup, dan titiknya tidak bertumpukan. */
const periksa=async(p,di)=>{
  const s=await p.evaluate(async()=>{
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const n=[],a=document.documentElement,ada=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.disabled&&!e.classList.contains('luar')
    if(a.scrollWidth>innerWidth+1||a.scrollHeight>innerHeight+1)n.push('halaman bergulir')
    for(const e of document.querySelectorAll('.peta a,.peta button,.peta .arc-grade'))if(ada(e)){
      const r=e.getBoundingClientRect(),nama=(e.getAttribute('aria-label')||e.className||e.textContent).trim().slice(0,32),k=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      if(r.width<43.5||r.height<43.5)n.push(`${nama}: kecil ${r.width.toFixed()}x${r.height.toFixed()}`)
      if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)n.push(nama+': di luar layar')
      else if(!k||!e.contains(k))n.push(`${nama}: tertutup ${k?.className?.baseVal??k?.className}`)
    }
    const t=[...document.querySelectorAll('.titik')].filter(ada).map(e=>e.getBoundingClientRect())
    t.forEach((r,i)=>{for(const q of t.slice(0,i))if(Math.hypot(r.x-q.x,r.y-q.y)<r.width-.5)n.push('titik bertumpukan')})
    const k=document.querySelector('.peta-panel')
    if(!k.hidden&&k.scrollHeight>k.clientHeight+2)n.push(`kartu terpotong ${k.scrollHeight}/${k.clientHeight}`)
    return n
  })
  for(const x of s)salah.push(di+': '+x)
}
// Tata letak baru dihitung oleh ResizeObserver, jadi tunggu dua bingkai sebelum menggambar.
const ukur=async(p,[width,height])=>{await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
const potret=(p,nama)=>p.screenshot({path:`${keluar}${nama}-${p.viewportSize().width}x${p.viewportSize().height}.jpg`,type:'jpeg',quality:84})

async function dunia(){
  const b=await buka('--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'),p=await halamanBaru(b)
  const maju=n=>p.evaluate(n=>{peta.S.M.maju(n);peta.S.M.maju(0);return peta.S.M.statistik()},n)
  const siap=g=>p.waitForFunction(g=>globalThis.peta?.siap&&peta.S.planet?.g===g&&peta.S.planet.jadi,g)
  try{
    await p.goto(asal+'/?uji&mutu=sedang&henti#/arena/0')
    await p.waitForSelector('.titik')
    angka.kerangka=Math.round(await p.evaluate(()=>performance.now()))
    await periksa(p,'sebelum dunia 3D siap')
    for(let g=0;g<7;g++){
      const mulai=Date.now()
      if(g)await p.selectOption('.arc-grade select',String(g))
      await siap(g)
      ;(angka.siap??=[]).push(Date.now()-mulai)
      await maju(4)
      for(const u of g===0||g===4?[...kecil,...besar]:kecil){
        await ukur(p,u)
        const s=await maju(.1)
        await periksa(p,`planet ${g} ${u}`)
        angka.panggilan=Math.max(angka.panggilan||0,s.panggilan);angka.segitiga=Math.max(angka.segitiga||0,s.segitiga)
        if(u!==kecil[3])await potret(p,'p'+g)
      }
      await ukur(p,kecil[0])
    }
    // Satu jari: ketuk titik, baca kartu, tutup, lalu buka jurnal.
    await maju(.1)
    await p.tap('.titik[data-bab="2"]');await maju(4)
    assert.equal(await p.locator('.peta-panel[data-isi=kartu] a.peta-utama').count(),1)
    assert.match(await p.getAttribute('a.peta-utama','href'),/^#\//)
    for(const u of kecil){await ukur(p,u);await maju(.1);await periksa(p,'kartu 3D '+u)}
    await ukur(p,kecil[0]);await maju(.1);await potret(p,'kartu')
    await p.tap('.peta-tutup');await p.waitForSelector('.peta-panel[data-isi=kila]')
    await p.tap('.peta-jurnal');await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{state:'detached'}).catch(()=>p.evaluate(()=>document.querySelector('dialog[open]')?.close()))
    // Main bebas: tiga pulau tiap halaman, pindah dengan tombol dan geseran.
    await p.tap('.peta-mode [data-mode=bebas]')
    for(let n=0;n<3;n++){
      if(n===1)await p.tap('.turn-next')
      if(n===2){const y=300;await p.mouse.move(300,y);await p.mouse.down();await p.mouse.move(200,y,{steps:4});await p.mouse.move(120,y,{steps:4});await p.mouse.up()}
      await p.waitForFunction(n=>peta.halaman===n&&peta.S.adaHalaman(n),n)
      await maju(4)
      for(const u of n?kecil.slice(0,3):[...kecil,...besar]){
        await ukur(p,u);const s=await maju(.1);await periksa(p,`halaman ${n+1} ${u}`);angka.panggilanBebas=Math.max(angka.panggilanBebas||0,s.panggilan)
        if(u!==kecil[3])await potret(p,'h'+n)
      }
      await ukur(p,kecil[0]);await maju(.1)
    }
    // Pergi dari peta melepas konteks WebGL-nya.
    await p.evaluate(()=>{globalThis.lama=document.querySelector('.peta-kanvas');location.hash='#/'})
    await p.waitForFunction(()=>!document.querySelector('.peta')&&!document.querySelector('.peta-kanvas')&&lama.getContext('webgl2').isContextLost())
    // Konteks yang hilang di tengah jalan menampilkan gambar datar yang tetap bisa dipakai.
    await p.emulateMedia({reducedMotion:'reduce'})
    await p.evaluate(()=>{location.hash='#/arena/1'});await p.waitForSelector('.peta-mode');await p.tap('.peta-mode [data-mode=petualangan]');await siap(1)
    await p.tap('.titik[data-bab="1"]');assert.equal(await p.evaluate(()=>peta.S.terbang),false,'gerak yang dikurangi tidak meluncur');await p.tap('.peta-tutup')
    await p.evaluate(()=>peta.S.M.renderer.getContext().getExtension('WEBGL_lose_context').loseContext())
    await p.waitForSelector('.peta-datar',{state:'attached'});await periksa(p,'konteks hilang')
    assert.equal(await p.locator('.peta-kanvas').count(),0)
  }finally{await b.close()}
}

async function datar(){
  const b=await buka('--disable-gpu','--disable-3d-apis'),p=await halamanBaru(b,{galat:false}),fokus=()=>p.evaluate(()=>[document.activeElement.className,document.activeElement.dataset.bab||'',getComputedStyle(document.activeElement).outlineStyle+getComputedStyle(document.activeElement).boxShadow])
  try{
    await p.goto(asal+'/#/arena/0');await p.waitForSelector('.titik');await p.waitForTimeout(1200)
    for(let g=0;g<7;g++){
      if(g){await p.selectOption('.arc-grade select',String(g));await p.waitForFunction(g=>document.querySelector('.peta-langit')?.dataset.g===String(g),g)}
      for(const u of [...kecil,...besar]){
        await ukur(p,u);await periksa(p,`datar ${g} ${u}`)
        for(let n=1;n<=6;n++){await p.evaluate(n=>{document.querySelector(`.titik[data-bab="${n}"]`).click();for(const a of document.getAnimations())try{a.finish()}catch{/* denyut tanpa akhir */}},n);await periksa(p,`kartu ${g}.${n} ${u}`)}
        await p.evaluate(()=>document.querySelector('.peta-tutup').click())
      }
    }
    await ukur(p,kecil[0]);await potret(p,'datar')
    // Papan ketik: panah memindah titik, Enter membuka kartu dan memindah fokus ke tombolnya, Escape kembali.
    await p.focus('.titik[data-bab="1"]');await p.keyboard.press('ArrowRight')
    let f=await fokus();assert.equal(f[1],'2');assert.doesNotMatch(f[2],/^none(none)?$/,'fokus harus terlihat')
    await p.keyboard.press('Enter');f=await fokus();assert.match(f[0],/peta-utama/)
    await p.keyboard.press('Escape');f=await fokus();assert.equal(f[1],'2')
    await p.focus('.peta-mode [data-mode=bebas]');await p.keyboard.press('Enter');await p.keyboard.press('ArrowRight')
    assert.equal((await p.textContent('.pager>span')).trim(),'2 / 3')
    // Halaman lobi bergeser masuk. Ukur sesudah diam, bukan di tengah geserannya.
    await p.evaluate(()=>{for(const a of document.getAnimations())try{a.finish()}catch{/* denyut tanpa akhir */}})
    for(const u of [...kecil,...besar]){await ukur(p,u);await periksa(p,'bebas datar '+u)}
    await ukur(p,kecil[0]);await potret(p,'datar-bebas')
    // Mode dan halaman diingat sesudah dibuka ulang.
    await p.reload();await p.waitForSelector('.world:visible')
    assert.equal((await p.textContent('.pager>span')).trim(),'2 / 3')
    // Kembali dari permainan membawa fokus ke pulau yang dibuka, juga di halaman ketiga.
    for(const [game,n] of [['kereta',2],['pulau',3]]){
      if(n===3)await p.click('.turn-next')
      await p.locator(`.world[data-game=${game}]`).press('Enter')
      await p.locator('#arcade .back,#island .cube-heading .back[aria-label="Arena 3D"]').first().press('Enter')
      await p.waitForSelector('.world:visible')
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),game)
      assert.equal((await p.textContent('.pager>span')).trim(),n+' / 3')
      assert.equal(await p.inputValue('.arc-grade select'),'6')
    }
    // Hemat data: mesin 3D tidak diunduh sama sekali.
    const q=await halamanBaru(b);let unduh=0
    await q.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));q.on('request',r=>{if(/papan-3d|panggung/.test(r.url()))unduh++})
    await q.goto(asal+'/#/arena/0');await q.waitForSelector('.peta-datar',{state:'attached'});await q.waitForTimeout(900);assert.equal(unduh,0)
  }finally{await b.close()}
}

async function cerita(){
  const b=await buka('--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'),p=await halamanBaru(b)
  try{
    await p.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({effects:false,teacher:false})))
    const simpan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('arkana.ja1.adventure.v1')))
    const pilih=aksi=>p.click(`.pt-tirai [data-aksi=${aksi}]`)
    await p.goto(asal+'/?uji&mutu=kilat&arah=0&henti#/petualangan/1/1')
    await p.waitForSelector('.pt-tirai [data-aksi=mulai]')
    const awal=await simpan()
    await pilih('rangkuman')
    assert.match(await p.textContent('.pt-pesan'),/meminjamkan inti cahaya/)
    for(const u of kecil){
      await ukur(p,u)
      assert.ok(await p.evaluate(()=>{const r=document.querySelector('.pt-muat').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),String(u))
    }
    await pilih('kembali');await pilih('rangkuman');await pilih('kembali')
    assert.deepEqual(await simpan(),awal)
    await pilih('mulai')
    await p.waitForSelector('.pt-tirai',{state:'hidden'})
    await p.click('.pt-tombol [data-aksi=lanjut]')
    await p.waitForFunction(()=>document.querySelector('.pt-kata').textContent.includes('Cahaya pertama'))
    await p.reload()
    await pilih('baru')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.aksi),'batal')
    await pilih('batal')
    assert.equal((await simpan()).episode.E07.titik.dialog.n,1)
    await pilih('lanjut')
    await p.waitForSelector('.pt-tirai',{state:'hidden'})
    assert.match(await p.textContent('.pt-kata'),/Cahaya pertama/)
    await p.reload()
    await pilih('baru');await pilih('ulangi')
    await p.waitForSelector('.pt-tirai',{state:'hidden'})
    assert.match(await p.textContent('.pt-kata'),/Assalamu/)
    const akhir=await simpan()
    assert.equal(akhir.episode.E07.tamat,true)
    assert.equal(akhir.episode.E07.kali,1)
    assert.deepEqual(akhir.episode.E08,awal.episode.E08)
    assert.deepEqual(akhir.tanda,awal.tanda)
  }finally{await b.close()}
}

async function lembar(){
  const b=await buka(),p=await b.newPage({viewport:{width:1600,height:900}}),n=['p0','p1','p2','p3','p4','p5','p6','h0','h1','h2']
  const semua=[...n.map(x=>[x+'-390x844',154]),...n.map(x=>[x+'-320x568',154]),...n.map(x=>[x+'-844x390',314]),['kartu-390x844',154],['datar-390x844',154],['datar-bebas-390x844',154]]
  try{
    let s=''
    for(const [f,l] of semua){const d=await readFile(keluar+f+'.jpg').catch(()=>null);if(d)s+=`<img width="${l}" src="data:image/jpeg;base64,${d.toString('base64')}">`}
    await p.setContent(`<style>body{margin:0;display:flex;flex-wrap:wrap;gap:5px;background:#fff}</style>${s}`)
    await p.waitForFunction(()=>[...document.images].every(i=>i.complete))
    await p.screenshot({path:keluar+'lembar.jpg',type:'jpeg',quality:88,fullPage:true})
  }finally{await b.close()}
}

try{
  if(bagian==='dunia'||bagian==='semua')await dunia()
  if(bagian==='datar'||bagian==='semua')await datar()
  if(bagian==='cerita'||bagian==='semua')await cerita()
}catch(e){salah.push('berhenti: '+e.stack.slice(0,900))}
finally{await lembar().catch(e=>salah.push('lembar '+e.message));server.close()}
console.log(JSON.stringify(angka))
if(angka.panggilan>250||angka.segitiga>350000)salah.push('melewati anggaran gambar')
if(salah.length){console.error([...new Set(salah)].slice(0,60).join('\n'));process.exitCode=1}
else console.log('Peta lulus.')
