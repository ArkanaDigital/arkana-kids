// Pintu petualangan di browser sungguhan: nilai bab, akses, kunci pendamping dan simpanan.
//   node qa/pintu.mjs            semua pemeriksaan
//   node qa/pintu.mjs --foto dir simpan juga gambar keadaan pentingnya
// Jawaban diperiksa server asli. Gamenya diganti modul kecil, jadi tidak memerlukan WebGL dan
// kegagalan di sini selalu tentang pintunya, bukan dunianya.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const json=rel=>JSON.parse(readFileSync(new URL(rel,import.meta.url)))
const buku=json('../web/buku.json'),kunci=json('../server/kunci.json')
const foto=process.argv.includes('--foto')&&process.argv[process.argv.indexOf('--foto')+1]
const KEMAJUAN='arkana.ja1.progress.v1',PETUALANGAN='arkana.ja1.adventure.v1'

const bab=(g,c)=>buku.levels[g].chapters[c-1].worksheets.map(id=>buku.worksheets[id])
const isian=v=>Array.isArray(v)?v.map(String):v&&typeof v==='object'?
  'valid' in v?{valid:v.valid,correct:v.valid?'':String(v.correct)}:{upper:v.upper.map(String),lower:v.lower.map(String),selected:v.selected}:String(v)
// Catatan lembar seperti yang disimpan aplikasi. `benar` soal pertama tepat, sisanya terisi tetapi salah.
function catat(s,benar=s.questions.length){
  const salah=k=>s.kind==='compare'?['<','=','>'].find(v=>v!==k):Array.isArray(k)?k.with(-1,'999'):'999'
  return {
    answers:Object.fromEntries(s.questions.map((q,i)=>{const k=isian(kunci[s.id][q.id]);return [q.id,i<benar?k:salah(k)]})),
    results:Object.fromEntries(s.questions.map((q,i)=>[q.id,i<benar])),
    revisi:1,final:{benar,total:s.questions.length,revisi:1},
    score:benar,done:benar===s.questions.length,updated:1,current:s.questions.length-1
  }
}
const penuh=(...daftar)=>Object.fromEntries(daftar.flat().map(s=>[s.id,catat(s)]))
const pecahan=(lembar,teks)=>Object.fromEntries(teks.split(',').map((p,i)=>{
  const [benar,total]=p.split('/').map(Number)
  assert.equal(lembar[i].questions.length,total)
  return [lembar[i].id,catat(lembar[i],benar)]
}))
const tamat=(...ids)=>({versi:1,episode:Object.fromEntries(ids.map(id=>[id,{dibuka:true,tamat:true,kali:1,titik:null,pada:1}])),tanda:[],pilihan:{},terakhir:null})

const PENGGANTI=`export function mainkan(id,api){
  window.main={id,api,hancur:0,jumlah:(window.main?.jumlah||0)+1}
  api.page('Pengganti','<section id="permainan">'+id+'<button id="mulai">Mulai</button></section>')
  document.querySelector('#mulai').onclick=()=>api.simpanan.buka(id)
  return {destroy(){window.main.hancur++}}
}`

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
let akar,hitung=0
const lulus=nama=>{hitung++;console.log('  ok',nama)}

/** Satu perangkat baru: penyimpanan sendiri, game pengganti, dan daftar galat yang harus kosong. */
async function perangkat({sheets={},simpanan,ukuran=[390,844],awal,lama=false}={}){
  const konteks=await browser.newContext({viewport:{width:ukuran[0],height:ukuran[1]},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  const galat=[],minta=[]
  await konteks.addInitScript(([kemajuan,petualangan,k,p])=>{
    if(location.protocol==='about:'||localStorage.getItem('qa'))return
    localStorage.setItem('qa','1')
    localStorage.setItem(k,kemajuan)
    if(petualangan)localStorage.setItem(p,petualangan)
  },[JSON.stringify({grade:1,sheets,versiNilai:lama?undefined:1}),simpanan&&JSON.stringify(simpanan),KEMAJUAN,PETUALANGAN])
  if(awal)await konteks.addInitScript(awal)
  await konteks.route('**/petualangan/main.mjs',r=>{minta.push(r.request().url());return r.fulfill({contentType:'text/javascript',body:PENGGANTI})})
  konteks.on('page',p=>{
    p.setDefaultTimeout(6000)
    p.on('pageerror',e=>galat.push(e.message))
    p.on('console',m=>{if(m.type()==='error')galat.push(m.text())})
  })
  const page=await konteks.newPage()
  const buka=async(hash,p=page)=>{await p.goto(akar+hash);await p.waitForSelector('.task,.door,.map,#permainan')}
  const baca=async(k,p=page)=>JSON.parse(await p.evaluate(k=>localStorage.getItem(k),k))
  return {konteks,page,buka,baca,minta,galat,async tutup(){
    assert.deepEqual(galat,[],'galat di halaman')
    await konteks.close()
  }}
}
const potret=async(page,nama)=>{if(foto)await page.screenshot({path:`${foto}/pintu-${nama}.png`})}
const gerbang=async page=>{
  await page.waitForSelector('#gate .gate')
  return page.evaluate(()=>{
    const g=document.querySelector('#gate .gate')
    return [g.querySelector('span')?.textContent??g.textContent,g.querySelector('b')?.textContent.trim()??null,g.getAttribute('href'),g.classList.contains('open')]
  })
}
const pintu=async page=>{
  await page.waitForSelector('.door-card')
  return page.evaluate(()=>[document.querySelector('.door-card p').textContent,document.querySelector('.door-actions .btn').textContent.trim(),
    document.querySelector('.door-actions .btn').getAttribute('href')])
}
const periksa=async page=>{
  const jawab=page.waitForResponse('**/api/check')
  await page.tap('[data-action=submit]')
  await jawab
  await page.waitForSelector('#outcome strong')
}
// Tekan lama dengan jari sungguhan, termasuk sedikit gemetar, atau dengan tetikus di komputer.
const tahan=async(page,ms=2150,tetikus=false)=>{
  const kotak=await page.locator('.companion').boundingBox(),x=kotak.x+30,y=kotak.y+kotak.height/2
  if(tetikus){
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.waitForTimeout(ms)
    return page.mouse.up()
  }
  const cdp=await page.context().newCDPSession(page)
  const jari=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await jari('touchStart',{x,y})
  await page.waitForTimeout(ms/2)
  await jari('touchMove',{x:x+4,y:y+3})
  await page.waitForTimeout(ms/2)
  await jari('touchEnd')
  await cdp.detach()
}

async function nilaiDanAkhirLembar(){
  const lembar=bab(1,2),[,,,,,,,delapan,,ujung]=lembar
  const sheets=pecahan(lembar,'5/6,5/5,8/8,5/5,5/5,4/4,5/8,1/5,1/3,1/1')
  delete sheets[ujung.id]
  const d=await perangkat({sheets,simpanan:tamat('E07')}),{page}=d
  await d.buka('latihan/'+ujung.id)
  assert.equal(await page.locator('#gate').evaluate(e=>e.childElementCount+':'+getComputedStyle(e).display),'0:none')

  // Satu pos dibiarkan kosong. Lembar ini belum selesai, walau sudah diperiksa.
  const pos=page.locator('#problems .ln-answer'),jawab=kunci[ujung.id][ujung.questions[0].id].map(String)
  for(const [i,v] of jawab.entries())if(i!==4)await pos.nth(i).fill(v)
  await periksa(page)
  assert.deepEqual(await gerbang(page),['Masih ada kotak yang kosong. Ayo isi dulu.',null,null,false])
  assert.deepEqual((await d.baca(KEMAJUAN)).sheets[ujung.id].kosong,[ujung.questions[0].id])
  await potret(page,'kosong')
  lulus('isian kosong belum dihitung selesai')

  // Mengubah jawaban menutup bilahnya lagi, lalu pemeriksaan berikutnya memberi nilai 79,92.
  await pos.nth(4).fill(jawab[4])
  assert.equal(await page.locator('#gate').evaluate(e=>e.childElementCount),0)
  await periksa(page)
  assert.equal(await page.textContent('#outcome strong'),'1 dari 1 benar.')
  assert.deepEqual(await gerbang(page),['Nilaimu 79,92. Ayo coba lagi sampai 80.','Buka Lembar 8','#/latihan/JA1-S1-02-08',false])
  assert.equal('kosong' in (await d.baca(KEMAJUAN)).sheets[ujung.id],false)
  assert.equal(await page.locator('#advance a').textContent().then(t=>t.trim()),'Bab berikutnya','belajar terus tetap bisa')
  await potret(page,'7992')
  await d.buka('petualangan/1/2')
  assert.deepEqual(await pintu(page),['Nilaimu 79,92. Ayo coba lagi sampai 80.','Buka Lembar 8','#/latihan/JA1-S1-02-08'])
  assert.deepEqual(d.minta,[],'episode terkunci tidak mengunduh gamenya')
  lulus('79,92 terkunci di akhir lembar dan di tautan langsung')

  // Perbaiki lembar yang ditunjuk. Empat dari lima sudah cukup: tidak harus sempurna.
  await page.tap('.door-actions .btn')
  await page.waitForSelector('.task')
  for(const [i,q] of delapan.questions.slice(0,4).entries()){
    await page.tap('#numbers');await page.tap(`[data-jump="${i}"]`)
    await page.locator(`[data-question-id="${q.id}"] .ln-options button`).nth(['<','=','>'].indexOf(kunci[delapan.id][q.id])).tap()
  }
  await page.tap('[data-question=next]')
  assert.equal(await page.isVisible('#advance'),false)
  await periksa(page)
  assert.equal(await page.textContent('#outcome strong'),'4 dari 5 benar.')
  assert.equal(await page.getByRole('link',{name:'Kembali ke akhir Lembar 10'}).textContent().then(t=>t.trim()),'Akhir Lembar 10')
  assert.equal(await page.locator('#gate').count(),0,'lembar lain tidak punya bilah')
  await potret(page,'kembali')
  await page.evaluate(([k,id])=>{const d=JSON.parse(localStorage.getItem(k));d.sheets[id].current=0;localStorage.setItem(k,JSON.stringify(d))},[KEMAJUAN,ujung.id])
  await page.tap('#advance a')
  assert.deepEqual(await gerbang(page),['Alhamdulillah, nilai babmu cukup.','Mulai petualangan','#/petualangan/1/2',true])
  await potret(page,'terbuka')
  lulus('lembar yang diperbaiki belakangan membawa kembali ke akhir Lembar 10')

  // Tombolnya memuat game sekali, dengan semua yang dibutuhkan.
  await page.tap('#gate a')
  await page.waitForSelector('#permainan')
  assert.deepEqual(await page.evaluate(()=>[main.id,main.jumlah,document.body.dataset.view,location.hash,Object.keys(main.api).sort().join()]),
    ['E08',1,'petualangan','#/petualangan/1/2','akses,buku,catatan,icon,page,showDialog,simpanan,sound,toast'])
  assert.equal((await d.baca(PETUALANGAN)).episode.E08,undefined,'unduhan saja belum memberi akses permanen')
  await page.tap('#mulai')
  await page.evaluate(()=>main.api.simpanan.catat('E08',{langkah:0,varian:0,keadaan:{},tempat:'bengkel'}))
  await page.goBack()
  assert.deepEqual((await gerbang(page)).slice(0,2),['Alhamdulillah, nilai babmu cukup.','Mulai petualangan'],'baru melihat pembukanya')
  await page.tap('#gate a')
  await page.waitForSelector('#permainan')
  await page.evaluate(()=>main.api.simpanan.catat('E08',{langkah:2,varian:1,keadaan:{},tempat:'penggulung'}))
  await page.goBack()
  assert.deepEqual((await gerbang(page)).slice(0,2),['Perjalananmu masih menunggu.','Lanjutkan'])
  assert.equal(await page.evaluate(()=>main.hancur),1,'game dibongkar saat ditinggal')
  lulus('tombol di akhir Lembar 10 membuka episodenya')

  // Muat ulang, lalu ulangi lembar dengan nilai lebih rendah. Aksesnya tetap.
  await page.reload()
  assert.deepEqual((await gerbang(page)).slice(0,3),['Perjalananmu masih menunggu.','Lanjutkan','#/petualangan/1/2'])
  await page.tap('.sheet-code');await page.tap('[data-action=retry]');await page.tap('#again')
  await page.waitForFunction(()=>!document.querySelector('#gate').childElementCount)
  await d.buka('petualangan/1/2')
  await page.waitForSelector('#permainan')
  const titik=await page.evaluate(()=>main.api.simpanan.episode('E08').titik)
  assert.deepEqual([titik.langkah,titik.varian,titik.tempat],[2,1,'penggulung'])
  lulus('muat ulang dan mengulang lembar tidak menghapus akses atau titik simpan')
  await d.tutup()
}

async function tepatDelapanPuluh(){
  const lembar=bab(1,2),ujung=lembar[9]
  const sheets=pecahan(lembar,'6/6,5/5,8/8,5/5,5/5,4/4,8/8,5/5,0/3,0/1')
  delete sheets[ujung.id]
  const d=await perangkat({sheets,simpanan:tamat('E07')}),{page}=d
  await d.buka('latihan/'+ujung.id)
  const pos=page.locator('#problems .ln-answer')
  for(let i=0;i<await pos.count();i++)await pos.nth(i).fill('1')
  await periksa(page)
  assert.equal(await page.textContent('#outcome strong'),'0 dari 1 benar.')
  assert.deepEqual(await gerbang(page),['Alhamdulillah, nilai babmu cukup.','Mulai petualangan','#/petualangan/1/2',true])
  assert.equal(await page.isVisible('#advance'),false,'bintang 100 tetap terpisah')
  await page.tap('#gate a')
  await page.waitForSelector('#permainan')
  lulus('tepat 80 terbuka walau Lembar 10 salah semua')
  await d.tutup()
}

async function tautanLangsung(){
  // Setiap evaluate dari Playwright dihitung browser sebagai ketukan. Pembuka tautan belum mengetuk apa pun.
  const d=await perangkat({awal:()=>Object.defineProperty(navigator,'userActivation',{value:{hasBeenActive:false}})}),{page}=d
  await d.buka('petualangan/3/2')
  assert.deepEqual(await pintu(page),['Selesaikan 10 lembar bab ini dulu. Ayo mulai dari lembar 1.','Buka Lembar 1','#/latihan/JA1-S3-02-01'])
  assert.deepEqual([await page.evaluate(()=>document.body.dataset.view),d.minta],['pintu',[]])
  assert.equal(await page.isVisible('#toast'),false)
  await potret(page,'halaman')
  await page.tap('.door-actions .btn')
  await page.waitForSelector('.task')
  assert.equal(await page.evaluate(()=>location.hash),'#/latihan/JA1-S3-02-01')
  lulus('tautan ke episode terkunci menjelaskan alasannya dan menunjukkan langkah berikutnya')

  for(let g=0;g<7;g++){
    await d.buka(`petualangan/${g}/1`)
    await page.waitForFunction(g=>window.main?.id==='E'+String(g*6+1).padStart(2,'0'),g)
    if(g===3)await page.tap('#mulai')
  }
  assert.deepEqual((await d.baca(KEMAJUAN)).sheets['JA1-TK-01-10'],undefined)
  assert.equal((await d.baca(PETUALANGAN)).episode.E19.dibuka,true)
  lulus('bab 1 semua jenjang terbuka tanpa satu lembar pun')

  for(const salah of ['petualangan/7/1','petualangan/0/7','petualangan/1','petualangan/1/1/1']){
    await d.buka(salah)
    await page.waitForSelector('.map')
  }
  // Mundur dan maju tidak melewati pemeriksaan akses.
  await d.buka('petualangan/3/1');await page.waitForSelector('#permainan')
  await d.buka('petualangan/3/2');await pintu(page)
  await page.goBack();await page.waitForSelector('#permainan')
  await page.goForward();await pintu(page)
  lulus('alamat asing kembali ke peta, mundur dan maju tetap diperiksa')
  await d.tutup()
}

async function kunciPendamping(){
  const d=await perangkat(),{page}=d
  await d.buka('petualangan/6/6')
  assert.equal((await pintu(page))[1],'Buka Lembar 1')
  const menyala=()=>page.getAttribute('.companion','aria-checked')
  await page.tap('[data-action=menu]')
  assert.equal(await page.getByRole('switch',{name:'Kunci pendamping'}).count(),1)
  assert.equal(await page.textContent('#companion-note'),'Buka semua episode dan pintu bonus di perangkat ini.')
  await page.tap('.companion')
  assert.deepEqual([await menyala(),await page.textContent('#companion-note')],['false','Untuk orang tua dan guru: tahan tombol ini 2 detik.'])
  await tahan(page,900)
  assert.equal(await menyala(),'false','dilepas sebelum dua detik')
  await potret(page,'menu')
  await tahan(page)
  assert.deepEqual([await menyala(),await page.textContent('#companion-note')],['true','Semua episode dan pintu bonus terbuka di perangkat ini.'])
  assert.equal(await page.isVisible('#panel'),true,'menunya tidak tertutup sendiri')
  await page.tap('#panel [data-action=dismiss]')
  assert.deepEqual(await pintu(page),['Dibuka dengan kunci pendamping.','Mulai petualangan','#/petualangan/6/6'])
  await page.tap('.door-actions .btn')
  await page.waitForFunction(()=>window.main?.id==='E42')
  await d.buka('petualangan/2/5')
  await page.waitForFunction(()=>window.main?.id==='E17')
  await page.evaluate(()=>main.api.simpanan.tamat('E17'))
  await page.reload()
  await page.waitForFunction(()=>window.main?.id==='E17')
  lulus('kunci pendamping membuka semua episode dan bertahan sesudah dimuat ulang')

  // Dimatikan dengan papan ketik. Yang hanya diintip terkunci lagi, yang tamat tetap terbuka.
  await d.buka('petualangan/6/6');await page.waitForSelector('#permainan')
  await d.buka('')
  await page.tap('[data-action=menu]')
  assert.equal(await menyala(),'true')
  await page.focus('.companion')
  await page.keyboard.press('Enter')
  assert.equal(await menyala(),'true','satu ketukan papan ketik belum cukup')
  await page.keyboard.down(' ')
  await page.waitForTimeout(2150)
  await page.keyboard.up(' ')
  assert.deepEqual([await menyala(),await page.textContent('#companion-note')],['false','Episode terbuka lagi lewat latihan.'])
  await tahan(page,2150,true)
  assert.deepEqual([await menyala(),await page.textContent('#companion-note')],['true','Semua episode dan pintu bonus terbuka di perangkat ini.'],'tetikus')
  // Pembaca layar tidak bisa menahan tombol. Kliknya datang tanpa penunjuk.
  await page.locator('.companion').evaluate(e=>e.click())
  assert.equal(await menyala(),'false')
  await d.buka('petualangan/6/6')
  assert.equal((await pintu(page))[1],'Buka Lembar 1')
  await d.buka('petualangan/2/5')
  await page.waitForFunction(()=>window.main?.id==='E17')
  lulus('kunci dimatikan: yang hanya diintip terkunci lagi, yang tamat tetap terbuka')
  await d.tutup()
}

async function catatanLama(){
  // Bentuk catatan sebelum ada petualangan: tanpa `kosong`, sebagian tanpa `current`.
  const sheets=penuh(bab(4,1),bab(4,2)),lembar=bab(4,2)
  for(const s of lembar){delete sheets[s.id].current;delete sheets[s.id].updated}
  const awal=lembar[0].id
  sheets[awal]=catat(lembar[0],1)
  for(const e of Object.values(sheets)){delete e.final;delete e.revisi}
  const kotor={answers:{[bab(5,1)[0].questions[0].id]:'12'},updated:7}
  sheets[bab(5,1)[0].id]=kotor
  const d=await perangkat({sheets,lama:true}),{page}=d
  await d.buka('latihan/'+lembar[9].id)
  const kini=await d.baca(KEMAJUAN)
  assert.equal(kini.versiNilai,1)
  for(const [id,lama] of Object.entries(sheets)){
    const {final,revisi,...isi}=kini.sheets[id]
    assert.deepEqual(isi,lama,id)
    assert.equal(!!final,!!lama.done,id)
  }
  // Tanpa `current` lembarnya terbuka di soal 1. Bilahnya tetap menunggu di soal terakhir.
  assert.match(await page.textContent('#numbers'),/1 \/ 3/)
  assert.equal(await page.locator('#gate').evaluate(e=>e.childElementCount),0)
  await page.tap('[data-question=next]');await page.tap('[data-question=next]')
  assert.deepEqual((await gerbang(page)).slice(0,2),['Periksa jawaban di akhir Lembar 1.','Buka Lembar 1'])
  await page.tap('#gate a')
  await page.waitForSelector('#problems .ln-answer:visible')
  // Server lama tidak memberi daftar kosong. Buku tetap dinilai, petualangan masih menunggu.
  await page.route('**/api/check',async r=>{
    const jawab=await r.fetch(),{empty,...lama}=await jawab.json()
    assert.ok(Array.isArray(empty))
    await r.fulfill({response:jawab,json:lama})
  },{times:1})
  await periksa(page)
  assert.equal((await d.baca(KEMAJUAN)).sheets[awal].final,undefined)
  assert.equal(await page.isVisible('#advance'),false)
  await periksa(page)
  await page.tap('#advance [data-end]')
  assert.deepEqual(await gerbang(page),['Selesaikan perjalanan sebelumnya dulu.','Main Bab 1','#/petualangan/4/1',false])
  await page.tap('#gate a')
  await page.waitForFunction(()=>window.main?.id==='E25')
  await page.evaluate(()=>main.api.simpanan.tamat('E25'))
  await page.goBack()
  assert.deepEqual((await gerbang(page)).slice(0,2),['Alhamdulillah, nilai babmu cukup.','Mulai petualangan'])
  lulus('nilai sempurna lama dipertahankan, data tanpa bukti lengkap menunggu Periksa di akhir')
  await d.tutup()
}

async function hanyaPemeriksaanAkhir(){
  const lembar=bab(1,2),[s]=lembar,sheets=penuh(lembar)
  sheets[s.id]={answers:sheets[s.id].answers,current:0}
  const d=await perangkat({sheets,simpanan:tamat('E07')}),{page}=d
  const baca=async()=>(await d.baca(KEMAJUAN)).sheets[s.id]
  await d.buka('latihan/'+s.id)
  await periksa(page)
  assert.equal((await baca()).done,true,'bintang sempurna tetap ada')
  assert.equal((await baca()).final,undefined)
  await page.reload()
  await page.waitForSelector('.task')
  await d.buka('petualangan/1/2')
  assert.equal((await pintu(page))[1],'Buka Lembar 1')
  assert.deepEqual(d.minta,[])
  await page.tap('.door-actions .btn')
  await page.tap('#numbers')
  await page.tap(`[data-jump="${s.questions.length-1}"]`)
  const kotak=page.locator('#problems .ln-answer:visible').first()
  const isi=await kotak.inputValue()
  const siap=Promise.withResolvers(),lepas=Promise.withResolvers()
  await page.route('**/api/check',async r=>{
    const jawab=await r.fetch()
    siap.resolve()
    await lepas.promise
    await r.fulfill({response:jawab})
  },{times:1})
  await page.tap('[data-action=submit]')
  await siap.promise
  await kotak.fill('999')
  await kotak.fill(isi)
  lepas.resolve()
  await page.waitForSelector('[data-action=submit]:enabled')
  assert.equal((await baca()).final,undefined,'balasan lama meski isian sama kembali')
  await d.konteks.setOffline(true)
  await page.waitForFunction(()=>!navigator.onLine)
  await page.tap('[data-action=submit]')
  assert.match(await page.textContent('#outcome'),/offline/)
  assert.equal((await baca()).final,undefined)
  await d.konteks.setOffline(false)
  await page.waitForFunction(()=>navigator.onLine)
  await periksa(page)
  const hasil=await baca()
  assert.deepEqual(hasil.final,{benar:6,total:6,revisi:hasil.revisi})
  await kotak.fill('999')
  assert.equal((await baca()).final,undefined,'edit membatalkan hasil akhir')
  await d.buka('petualangan/1/2')
  assert.equal((await pintu(page))[1],'Buka Lembar 1')
  assert.deepEqual(d.minta,[])
  lulus('Periksa di tengah, reload, balasan usang, offline dan edit tidak memberi akses')
  await d.tutup()
}

async function papanPasangan(){
  const lembar=bab(1,2),s=lembar[1],sheets=penuh(lembar)
  const {answers}=sheets[s.id]
  sheets[s.id]={answers}
  const d=await perangkat({sheets,simpanan:tamat('E07')}),{page}=d
  const baca=async()=>(await d.baca(KEMAJUAN)).sheets[s.id]
  const sambung=async()=>{
    await page.locator('#problems .ln-item button').first().tap()
    await page.locator('.ln-option').nth(s.options.map(String).indexOf(answers[s.questions[0].id])).tap()
  }
  await d.buka('latihan/'+s.id)
  await sambung()
  await periksa(page)
  assert.equal((await baca()).final,undefined)
  await sambung()
  await periksa(page)
  const hasil=await baca()
  assert.deepEqual(hasil.final,{benar:5,total:5,revisi:hasil.revisi})
  await page.tap('#advance [data-end]')
  assert.equal((await gerbang(page))[1],'Mulai petualangan')
  lulus('papan pasangan menunggu semua soal, lalu cukup satu kali Periksa')
  await d.tutup()
}

async function lintasMusim(){
  // Semua nilai sudah diterima. Periksa 42 pintu di UI tanpa kunci pendamping.
  const d=await perangkat({sheets:penuh(Object.values(buku.worksheets))}),{page}=d
  const tamat=[]
  for(let g=0;g<7;g++){
    await d.buka('petualangan/'+g+'/2')
    assert.equal((await pintu(page))[1],'Main Bab 1')
    for(let c=1;c<=6;c++){
      const id='E'+String(g*6+c).padStart(2,'0')
      await d.buka('latihan/'+bab(g,c)[9].id)
      assert.deepEqual((await gerbang(page)).slice(1),['Mulai petualangan',`#/petualangan/${g}/${c}`,true],id)
      await page.tap('#gate a')
      await page.waitForFunction(id=>window.main?.id===id,id)
      await page.tap('#mulai')
      await page.evaluate(()=>main.api.simpanan.tamat(main.id))
      tamat.push(id)
    }
  }
  const hasil=(await d.baca(PETUALANGAN)).episode
  assert.deepEqual(Object.keys(hasil),tamat)
  assert.ok(tamat.every(id=>hasil[id].tamat&&hasil[id].kali===1))
  lulus('42 hasil Lembar 10 menuju episode yang tepat di tujuh kelas')
  await d.tutup()
}

async function gangguan(){
  const d=await perangkat(),{page}=d
  // Gamenya gagal diunduh.
  await d.konteks.route('**/petualangan/main.mjs',r=>r.abort())
  await d.buka('petualangan/1/1')
  assert.deepEqual((await pintu(page)).slice(0,2),['Perjalanan ini belum bisa dibuka. Periksa koneksimu, lalu coba lagi.','Coba lagi'])
  assert.equal(d.galat.length>0,true)
  await potret(page,'gagal')
  await d.konteks.unroute('**/petualangan/main.mjs')
  let lepas
  const tunggu=new Promise(r=>{lepas=r})
  await d.konteks.route('**/petualangan/main.mjs',r=>r.fulfill({contentType:'text/javascript',body:PENGGANTI}))
  d.galat.length=0
  await page.tap('.door-actions .btn')
  await page.waitForSelector('#permainan')
  lulus('unduhan yang gagal bisa dicoba lagi')

  // Anak pindah halaman saat gamenya masih diunduh.
  await d.konteks.unroute('**/petualangan/main.mjs')
  await d.konteks.route('**/petualangan/main.mjs',async r=>{await tunggu;await r.fulfill({contentType:'text/javascript',body:PENGGANTI})})
  await page.goto('about:blank')
  await page.goto(akar+'petualangan/2/1')
  await page.waitForFunction(()=>document.querySelector('.loading')?.textContent.includes('Menyiapkan perjalanan'))
  await page.evaluate(()=>{location.hash='#/kemajuan'})
  await page.waitForSelector('.progress-page')
  lepas()
  await page.waitForTimeout(400)
  assert.deepEqual(await page.evaluate(()=>[window.main?.jumlah??0,document.body.dataset.view]),[0,'progress'])
  assert.equal(await d.baca(PETUALANGAN).then(x=>x?.episode.E13),undefined,'belum jadi dibuka')
  lulus('unduhan yang terlambat tidak merebut halaman')
  await d.tutup()

  // Penyimpanan penuh atau diblokir: tetap bermain, dan kabarnya sekali saja.
  const p=await perangkat({awal:()=>{
    window.kabar=0
    const tulis=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith('arkana.ja1.adventure'))throw new DOMException('penuh','QuotaExceededError')
      return tulis.call(this,k,v)
    }
    addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{if(document.querySelector('#toast').textContent.startsWith('Progres petualangan'))window.kabar++})
      .observe(document.querySelector('#toast'),{childList:true}))
  }})
  await p.buka('petualangan/1/1')
  await p.page.waitForSelector('#permainan')
  await p.page.tap('#mulai')
  assert.equal(await p.page.textContent('#toast'),'Progres petualangan tersimpan selama halaman ini terbuka.')
  await p.page.evaluate(()=>{const s=main.api.simpanan;s.temukan('E07');s.tamat('E07')})
  assert.deepEqual(await p.page.evaluate(()=>[window.kabar,main.api.simpanan.episode('E07').tamat,main.api.akses(1,1).tombol]),[1,true,'Main lagi'])
  await p.tutup()
  lulus('penyimpanan penuh: bermain di memori dengan satu kabar')
}

async function duaTab(){
  const lembar=bab(1,2),d=await perangkat({sheets:penuh(lembar)}),{page}=d
  await d.buka('latihan/'+lembar[9].id)
  assert.equal((await gerbang(page))[1],'Main Bab 1')
  const lain=await d.konteks.newPage()
  await d.buka('petualangan/1/1',lain)
  await lain.waitForSelector('#permainan')
  await lain.evaluate(()=>main.api.simpanan.tamat('E07'))
  await page.waitForFunction(()=>document.querySelector('#gate b')?.textContent.includes('Mulai petualangan'))
  lulus('episode yang ditamatkan di tab lain langsung membuka pintunya')
  await d.buka('latihan/'+lembar[0].id,lain)
  const kotak=lain.locator('#problems .ln-answer:visible').first(),isi=await kotak.inputValue()
  await kotak.fill('999')
  await page.waitForSelector('#gate a:not(.open)')
  assert.equal((await gerbang(page))[1],'Buka Lembar 1')
  await kotak.fill(isi)
  await periksa(lain)
  await page.waitForSelector('#gate a.open')
  assert.equal((await gerbang(page))[1],'Mulai petualangan')
  lulus('edit dan pemeriksaan akhir di tab lain memperbarui syarat sebelum episode dibuka')
  await d.tutup()
}

/** Bilahnya tidak boleh menambah gulungan. Pembandingnya halaman yang sama tanpa bilah. */
async function tataLetak(){
  // Kalimat dan tombol terpanjang yang bisa dibuat akses.mjs.
  const isi=[
    ['8 dari 10 lembar selesai. Ayo lanjutkan lembar 9.','Buka Lembar 9',false],
    ['Nilaimu 79,92. Ayo coba lagi sampai 80.','Buka Lembar 8',false],
    ['Selesaikan perjalanan sebelumnya dulu.','Main Bab 5',false],
    ['Selesaikan perjalanan sebelumnya dulu.','Bab 4 · Lembar 10',false],
    ['Alhamdulillah, perjalanan ini sudah selesai.','Main lagi',true],
    ['Alhamdulillah, nilai babmu cukup.','Mulai petualangan',true]
  ]
  const semua=Object.values(buku.worksheets),ujung=semua.filter(s=>s.sheet===10)
  assert.equal(ujung.length,42)
  const masalah=[],lega={}
  let contoh
  for(const mutu of ['tepat','salah']){
    const sheets=Object.fromEntries(semua.map(s=>[s.id,catat(s,s.questions.length-(mutu==='salah'?1:0))]))
    const d=await perangkat({sheets}),{page}=d
    await d.buka('')
    for(const [width,height] of [[320,568],[375,667],[390,844],[568,320],[844,390],[1024,600],[1280,760]]){
      await page.setViewportSize({width,height})
      const nama=width+'×'+height
      lega[nama]??=[]
      for(const s of ujung){
        await page.evaluate(id=>{location.hash='#/latihan/'+id},s.id)
        await page.waitForFunction(kode=>document.querySelector('.sheet-code')?.textContent.includes('Hal. '+kode+' ')&&document.querySelector('#gate .gate'),s.page)
        contoh??=await page.locator('#gate').innerHTML()
        const hasil=await page.evaluate(async([isi,contoh])=>{
          await document.fonts.ready
          const kotak=document.querySelector('#gate'),asli=kotak.innerHTML,q=s=>document.querySelector(s)
          const ukur=()=>{
            const lebih=e=>Math.max(0,e.scrollHeight-e.clientHeight)
            const daftar=q('#problems .ln-list'),p=q('#problems')
            return {soal:lebih(p),ajar:lebih(q('.lesson')),halaman:lebih(document.documentElement),
              samping:Math.max(0,document.documentElement.scrollWidth-innerWidth,p.scrollWidth-p.clientWidth,q('.lesson').scrollWidth-q('.lesson').clientWidth),
              sisa:Math.round(p.clientHeight-daftar.getBoundingClientRect().height-8)}
          }
          kotak.innerHTML=''
          const tanpa=ukur(),keluar=[],kabar=q('#toast')
          kabar.textContent='Ketuk Dengarkan untuk memulai suara.'
          for(const [teks,tombol,buka] of isi){
            kotak.innerHTML=contoh
            const g=q('#gate .gate')
            g.classList.toggle('open',buka)
            g.querySelector('span').textContent=teks
            g.querySelector('b').firstChild.data=tombol+' '
            const r=g.getBoundingClientRect(),b=g.querySelector('b').getBoundingClientRect(),aksi=q('.task-actions').getBoundingClientRect()
            kabar.hidden=false
            const t=kabar.getBoundingClientRect()
            kabar.hidden=true
            const tertutup=t.top<r.bottom&&t.bottom>r.top&&t.left<r.right&&t.right>r.left
            const tumpang=tertutup||r.bottom>aksi.top+1||r.bottom>innerHeight||r.left<0||r.right>innerWidth+.5||b.right>r.right+.5||g.scrollWidth>g.clientWidth
            keluar.push({teks,...ukur(),tinggi:Math.round(r.height),tumpang})
          }
          kotak.innerHTML=asli
          return {tanpa,keluar}
        },[isi,contoh])
        for(const k of hasil.keluar){
          const buruk=['soal','ajar','halaman','samping'].filter(x=>k[x]>2&&k[x]>hasil.tanpa[x])
          if(buruk.length||k.tumpang||k.tinggi<44)masalah.push([nama,mutu,s.id,k.teks,buruk.map(x=>`${x} ${hasil.tanpa[x]}→${k[x]}`).join(),k.tumpang,k.tinggi].join(' | '))
        }
        lega[nama].push(Math.min(...hasil.keluar.map(k=>k.sisa))-hasil.tanpa.sisa)
      }
    }
    await d.tutup()
  }
  if(masalah.length)console.log(masalah.slice(0,40).join('\n'),'\n',masalah.length)
  assert.equal(masalah.length,0)
  for(const [nama,n] of Object.entries(lega)){
    n.sort((a,b)=>a-b)
    console.log(`     ${nama}: ruang soal berubah ${n[0]}…${n.at(-1)} px`)
  }
  lulus('bilah tidak menambah gulungan dan tidak tertutup kabar singkat pada 42 Lembar 10 di tujuh ukuran layar')

  // Lembar lain tidak berubah sama sekali.
  const d=await perangkat({sheets:penuh(bab(1,2))}),{page}=d
  for(const s of bab(1,2).slice(0,9)){
    await d.buka('latihan/'+s.id)
    assert.equal(await page.locator('#gate').count(),0)
  }
  // Halaman terkunci dan menu muat di layar tanpa digulung.
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,760]]){
    await page.setViewportSize({width,height})
    for(const [g,c] of [[0,2],[1,2],[3,6],[6,6]]){
      await d.buka(`petualangan/${g}/${c}`)
      const lebih=await page.evaluate(async()=>{
        await document.fonts.ready
        return [...document.querySelectorAll('html,.door,.door-card')].map(e=>[e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth]).flat().filter(n=>n>1)
      })
      assert.deepEqual(lebih,[],`halaman terkunci ${width}×${height} ${g}/${c}`)
    }
    if(height<390)continue
    await page.click('[data-action=menu]')
    assert.ok(await page.evaluate(()=>panel.scrollHeight-panel.clientHeight)<=1,`menu ${width}×${height}`)
    await page.click('#panel [data-action=dismiss]')
  }
  lulus('lembar lain tidak punya bilah, halaman terkunci dan menu muat di layar')
  await d.tutup()
}

try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  akar='http://127.0.0.1:'+server.address().port+'/#/'
  for(const uji of [nilaiDanAkhirLembar,tepatDelapanPuluh,tautanLangsung,kunciPendamping,catatanLama,hanyaPemeriksaanAkhir,papanPasangan,lintasMusim,gangguan,duaTab,tataLetak]){
    console.log(uji.name)
    await uji()
  }
  console.log(hitung,'pemeriksaan pintu lulus')
}finally{
  server.close()
  await browser.close()
}
