import {menu,listenMenu,menusWithGamepad,codeId} from './jalur/menu.mjs'
import { tracks } from './misi.mjs'
import { images } from './ilustrasi.mjs'
import { cariLembar } from './kode.mjs'
import { renderLatihan } from './latihan.mjs'
import { startScanner, readImage } from './scan.mjs'
import { createSound } from './suara.mjs'
import { narasiSoal, screenInstruction, screenHint } from './narasi.mjs'
import { feedbackVoice,questionVoice } from './guru.mjs'
import { paginate } from './halaman.mjs'
import { episode,idEpisode } from './petualangan/naskah.mjs'
import { migrasiNilai,nilaiLembar } from './petualangan/nilai.mjs'
import { aksesEpisode } from './petualangan/akses.mjs'
import { bukaSimpanan } from './petualangan/simpan.mjs'
import { akarRute,muatkan,tunggu } from './muat.mjs'
import { bukaHadiah } from './bonus/hadiah.mjs'
import { ucap as ucapBonus } from './bonus/ucap.mjs'

const $=s=>document.querySelector(s)
const main=$('#utama'), panel=$('#panel')
const shapes={
 menu:'M3 6h18M3 12h18M3 18h18',
 play:'M6 4l13 8-13 8Z',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 stop:'M6 6h12v12H6Z',
 cube:'m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5m-9 5L3 7m9 5v10',
 rotateL:'m8 3-5 5 5 5M3 8h10a7 7 0 1 1-6.2 10',
 rotateR:'m16 3 5 5-5 5m5-5h-10a7 7 0 1 0 6.2 10',
 book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 chart:'M4 20V10h3v10H4Zm7 0V4h3v16h-3Zm7 0v-7h3v7h-3Z',
 map:'M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Zm0 0v13.5M15 6.5V20',
 list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
 zoom:'M16 16l5 5M10.5 7v7M7 10.5h7M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 scan:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m0-3h18M8 8h2m4 8h2',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 right:'m9 5 7 7-7 7',close:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',
 hash:'M9 3 5 21M19 3l-4 18M3 9h19M2 15h19',
 star:'m12 2 3 6.5L22 10l-5 5 1.2 7L12 18.5 5.8 22 7 15l-5-5 7-1.5Z',
 photo:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M15 8h1',
 help:'M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1-1 2.2m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
 reset:'M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6',
 gift:'M3 9h18v4H3Zm2 4h14v8H5Zm7-4v12M12 9C7 9 6 3 9 3s3 6 3 6 0-6 3-6 2 6-3 6',
 flag:'M5 21V4c5-4 10 4 15 0v10c-5 4-10-4-15 0'
}
function icon(name,size=20){
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${shapes[name]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="/petualangan/pintu.css">')
const escapeText=val=>String(val).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const art=n=>`<span aria-hidden="true" class="art art${n}"></span>`
const sound=createSound(window,message=>{
  const error=$('#sound-error')||$('#dialog-alert')
  if(panel.open&&error)error.textContent=message
  else if($('#cube-hint[open] [role=status]'))$('#cube-hint[open] [role=status]').textContent=message
  else toast(message)
})
function listen(text,label='Dengarkan'){
  return `<button type="button" class="listen" data-ucap="${escapeText(text)}" aria-pressed="false">
    <span>${icon('sound',19)} ${escapeText(label)}</span><span>${icon('stop',18)} Hentikan</span>
  </button>`
}
function soundPanel(){
  showDialog('Pengaturan suara',`
    <button type="button" role="switch" aria-checked="${sound.teacher}" data-action="teacher">
      Mode guru <span aria-hidden="true"></span>
    </button>
    <p class="sound-note">Bacakan soal dan beri semangat saat jawaban diperiksa.</p>
    <button type="button" role="switch" aria-checked="${sound.enabled}" data-action="effects">
      Efek suara <span aria-hidden="true"></span>
    </button>
    <button class="listen sound-test" data-action="preview" ${sound.enabled?'':'disabled'}>${icon('play',17)} Coba efek</button>
    <div role="status" id="sound-error"></div>
    <hr>
    <strong id="speed-label">Kecepatan membaca</strong>
    <div class="speech-speed" role="group" aria-labelledby="speed-label">
      <button data-speed="slow" aria-pressed="${sound.slow}">Pelan</button>
      <button data-speed="normal" aria-pressed="${!sound.slow}">Biasa</button>
    </div>
    ${listen('Halo! Yuk, kita belajar bersama. Hitung baloknya satu per satu.', 'Coba suara')}
    <p class="sound-note">Ketuk Dengarkan untuk mengulang. Cek volume media dan suara bahasa Indonesia di HP jika soal belum terbaca.</p>`)
}
function menuPanel(){
  showDialog('Menu',`<div class="app-menu">
    <a href="#/arena/${state.grade}">${icon('cube')} Arena 3D</a>
    <a href="#/dua">${icon('star')} Timbang Tepat · Dua Piring</a>
    <a href="#/neraca">${icon('star')} Timbang Tepat · Buat 5</a>
    <button data-action="journal">${icon('book')} Jurnal Matematika</button>
    <button data-action="code">${icon('hash')} Masukkan kode buku</button>
    <button data-action="scan">${icon('scan')} Pindai QR</button>
    <button data-action="help">${icon('help')} Cara menggunakan</button>
    <button data-action="install">${icon('download')} Pasang aplikasi</button>
    </div>
    <button type="button" role="switch" class="companion" aria-checked="${simpanan.kunci}" aria-describedby="companion-note">
      Kunci pendamping <span aria-hidden="true"></span>
    </button>
    <p class="sound-note" id="companion-note" role="status">Buka semua episode dan bonus.</p>
    <small class="note">Arkana Kids · 3.10.0</small>`)
  const key=$('.companion'),note=$('#companion-note')
  holdToConfirm(key,()=>{
    simpanan.aturKunci(!simpanan.kunci)
    key.setAttribute('aria-checked',simpanan.kunci)
    note.textContent=simpanan.kunci?'Semua episode dan bonus terbuka.':'Episode terbuka lagi lewat latihan.'
    sound.play('place')
  },()=>{note.textContent='Untuk orang tua dan guru: tahan tombol ini 2 detik.'})
}
// A small check for adults. A quick tap only explains, holding for two seconds confirms.
function holdToConfirm(button,confirm,explain){
  let wait,held=false
  const release=()=>{clearTimeout(wait);button.classList.remove('holding')}
  const hold=()=>{
    release()
    held=false
    button.classList.add('holding')
    wait=setTimeout(()=>{release();held=true;if(panel.open&&button.isConnected)confirm()},2000)
  }
  const keyed=e=>{
    if(e.key!=='Enter'&&e.key!==' ')return false
    e.preventDefault()
    return true
  }
  button.onpointerdown=e=>{if(e.button===0)hold()}
  button.onpointerup=button.onpointerleave=button.onpointercancel=button.onblur=release
  button.oncontextmenu=e=>e.preventDefault()
  button.onkeydown=e=>{if(keyed(e)&&!e.repeat)hold()}
  button.onkeyup=e=>{if(keyed(e)){release();if(!held)explain()}}
  // Screen readers and voice control cannot hold. Their click arrives without a pointer.
  button.onclick=e=>{
    if(e.detail===0)confirm()
    else if(!held)explain()
  }
}
// Chapter artwork is decorative. Only the visual math examples convey data.
function sceneArt(id,number){
  const picture=images[id]
  return picture ? `<img class="scene-art" src="${escapeText(picture.hero)}" width="360" height="240" alt="">` : art(number)
}
function visualExample(picture,id){
  if(!picture)return ''
  return `<button class="demo-strip" data-action="example" data-sheet="${id}" aria-haspopup="dialog">${icon('zoom',18)} Contoh</button>`
}
const sheetHref=id=>'#/latihan/'+id
const chapterHref=(g,c)=>`#/bab/${g}/${c}`
let book, experiments=[], timer, installEvent, stopCamera, modalTicket=0
let storageOK=true
const storeKey='arkana.ja1.progress.v1'
const cubeKey='arkana.ja1.cubes.v1'
let cubeRecords={}
let state={grade:0,sheets:{},versiNilai:1}
try {
  const restored=JSON.parse(localStorage.getItem(storeKey))
  if (restored && Number.isInteger(restored.grade) && restored.grade>=0 && restored.grade<=6 &&
    restored.sheets && typeof restored.sheets==='object' && !Array.isArray(restored.sheets)) state=restored
} catch { storageOK=false }
// A tap on a block never needs to serialize the answers to 420 worksheets.
try{
  const restored=JSON.parse(localStorage.getItem(cubeKey))
  if(restored && typeof restored==='object' && !Array.isArray(restored))cubeRecords=restored
}catch{storageOK=false}
// Adventure progress lives apart from the worksheet answers. Blocked storage falls back to memory.
let journal
try{journal=window.localStorage}catch{/* handled by bukaSimpanan */}
const simpanan=bukaSimpanan(journal,{gagal:()=>toast('Progres petualangan tersimpan selama halaman ini terbuka.')})
// Every way into an episode asks this one function. Pass false to ignore the companion key.
const akses=(g,c,kunciPendamping)=>aksesEpisode({buku:book,catatan:state.sheets,simpanan,kunciPendamping},g,c)
// Kado dan kunci dihitung dari progres di atas. Kunci pendamping juga membuka semua pintu bonus.
const hadiah=bukaHadiah(journal,{semuaTerbuka:()=>simpanan.kunci})
let refresh // Redraws an open door after the companion key or another tab changes the answer.
simpanan.pantau(()=>{refresh?.();kabarKado()})
// A check or retry in another tab also changes the open gate. Keep the live sheet
// object while it is unchanged. Replacing a changed form retires its pending request.
window.addEventListener('storage',e=>{
  if(!book||e.key!==storeKey||!e.newValue)return
  let incoming
  try{incoming=JSON.parse(e.newValue)}catch{return}
  if(incoming?.versiNilai!==1||!incoming.sheets||typeof incoming.sheets!=='object'||Array.isArray(incoming.sheets))return
  const id=location.hash.match(/^#\/latihan\/(.+)$/)?.[1]
  const changed=id&&JSON.stringify(state.sheets[id])!==JSON.stringify(incoming.sheets[id])
  if(id&&!changed&&state.sheets[id])incoming.sheets[id]=state.sheets[id]
  for(const key of Object.keys(state.sheets))if(!Object.hasOwn(incoming.sheets,key))delete state.sheets[key]
  Object.assign(state.sheets,incoming.sheets)
  if(changed)return route()
  refresh?.()
  arena?.refresh?.()
})
function saveCubes(){
  try{localStorage.setItem(cubeKey,JSON.stringify(cubeRecords))}
  catch{storageOK=false;connection()}
  kabarKado()
}
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(state));storageOK=true}
  catch{storageOK=false}
  connection()
  kabarKado()
}
let tungguKado,tutupKado
// Kado baru diumumkan sekali, setelah layar hasil sempat terbaca.
function kabarKado(){
  clearTimeout(tungguKado)
  tungguKado=setTimeout(function kabar(){
    const n=hadiah.siap,b=$('#gift-count')
    b.hidden=!n;b.textContent=n
    $('#gift-link').setAttribute('aria-label',n?`Halaman, ${n} kado menunggu`:'Halaman')
    // Jangan memotong soal atau permainan. Kabarnya menunggu sampai anak kembali ke peta atau kartu Tanda.
    if(/^#\/(latihan|pulau|main|petualangan|jelajah|neraca|dua|halaman|pintu|bonus|cerita|peta)(\/|$)/.test(location.hash)||!hadiah.siap)return
    // Pesan Guru di kartu Tanda didengar sampai selesai dulu.
    if(sound.speaking){tungguKado=setTimeout(kabar,500);return}
    if(!hadiah.baru())return
    const k=$('#gift')
    k.innerHTML=`<img src="/bonus/potret/kado.webp" width="76" height="76" alt=""><p><strong>Kamu dapat kado!</strong><span>Ada mainan dan kunci di dalamnya.</span></p>
      <a class="btn" href="#/halaman">Buka</a><button class="btn outline">Nanti</button><button class="listen" aria-label="Dengarkan" hidden></button>`
    k.hidden=false
    // Kabarnya pergi sendiri supaya tidak menutupi tombol di bawahnya. Lencana di tajuk tetap ada.
    clearTimeout(tutupKado);tutupKado=setTimeout(()=>{k.hidden=true},10000)
    k.querySelector('.outline').onclick=()=>{k.hidden=true}
    if(!panel.open)sound.dialogue(k.querySelector('.listen'),ucapBonus['kado-datang'])
  },900)
}
function connection(){
  const box=$('#network')
  box.classList.toggle('offline',!navigator.onLine)
  box.hidden=storageOK && navigator.onLine
  box.textContent= !storageOK ? 'Penyimpanan perangkat tidak tersedia. Jawaban hanya bertahan selama halaman ini terbuka.' :
    !navigator.onLine ? 'Sedang offline. Arena 3D tetap bisa dimainkan. Periksa lembar buku saat online.' : ''
}
function toast(message){
  const view=$('#toast')
  clearTimeout(timer);view.hidden=false;view.textContent=message
  timer=setTimeout(()=>view.hidden=true,4000)
}
const completed=id=>!!state.sheets[id]?.done
const countDone=ids=>ids.filter(completed).length
const percent=(n,total)=>Math.round(100*n/total)
const track=(n,max)=>`<span class="track" aria-hidden="true"><span style="width:${percent(n,max)}%"></span></span>`
const indexFor=(g,c)=>book.levels[g].chapters[c-1]
function gradeIds(g){return book.levels[g].chapters.flatMap(ch=>ch.worksheets)}
function inProgress(g){
  const ids=gradeIds(g)
  const last=ids.filter(id=>state.sheets[id]?.updated&&!completed(id)).sort((a,b)=>state.sheets[b].updated-state.sheets[a].updated)[0]
  return last||ids.find(id=>!completed(id))||ids[0]
}
let releaseList
const positions=new Map()
function pager(){
  return `<nav class="pager" aria-label="Halaman">
    <button class="turn-prev">${icon('back',18)} Sebelumnya</button>
    <span aria-live="polite"></span>
    <button class="turn-next">Berikutnya ${icon('arrow',18)}</button>
  </nav>`
}
function bindList(key){
  releaseList?.()
  releaseList=paginate($('.tiles'),$('.pager'),first=>{
    sound.stop()
    sound.play('tap')
    positions.set(key,first)
  },positions.get(key)||0)
}
function page(title,html){
  releaseList?.()
  releaseList=null
  sound.stop()
  document.title=title+' · Arkana Kids'
  main.innerHTML=html
  main.scrollTop=0
  main.focus({preventScroll:true})
}
let island,arena,navigation=0
function cubeLink(g, sheet){
  const track=tracks[g]
  const candidates=track.missions.map((m,i)=>i+1).filter(n=>!sheet||track.missions[n-1].sheet===sheet)
  if(!candidates.length)return ''
  const done=n=>!!cubeRecords[g+'-'+n]?.earned
  const step=candidates.find(n=>!done(n)) || candidates[0]
  const total=candidates.filter(done).length
  return `<a class="cube-open${sheet?' compact':''}" href="#/pulau/${g}/${step}">
    <span class="toy" aria-hidden="true"><i></i><i></i><i></i></span>
    <span><strong>Pulau Kubus</strong><span>${track.title}${sheet?'':' · '+total+'/5 misi'}</span></span>
    <b>Main${icon('right',17)}</b></a>`
}
function home(){
  document.body.dataset.view='home'
  const g=state.grade,level=book.levels[g],ids=gradeIds(g),next=inProgress(g),n=countDone(ids)
  const begun=ids.some(id=>state.sheets[id]?.updated)
  const startLabel=n===60?'Berlatih lagi':begun?'Lanjut belajar':'Mulai belajar'
  const row=book.worksheets[next]
  page('Jejak Angka',`
    ${menu('math',icon)}
    <section class="hero">
      <div class="intro">
        <div class="eyebrow hero-kicker"><span></span> Matematika · ${level.name}</div>
        <h1>Jejak <em>Angka</em></h1>
        <p>${begun?`<strong>${level.name} · Bab ${row.chapter}</strong><br>${escapeText(row.title)} &nbsp;·&nbsp; Lembar ${row.sheet}`:'Ikuti jalurnya, pecahkan soal, dan temukan harta karun di ujung perjalananmu.'}</p>
        <div class="hero-cta">
          <a class="btn" href="${sheetHref(next)}">${startLabel} ${icon('arrow')}</a>
          <button class="btn outline" data-action="code" aria-label="Masukkan kode">${icon('hash')} <span>Kode buku</span></button>
        </div>
        ${listen('Selamat datang di Jejak Angka! Pilih kelasmu di peta belajar. Ketuk '+startLabel+' atau pilih satu bab. Untuk bermain, ketuk Arena 3D.','Cara bermain')}
      </div>
      <img fetchpriority="high" width="1536" height="1024" class="island" src="/assets/pulau.webp" alt="Pulau dengan kastel balok, kereta, tenda, perahu layar, mercusuar, dan peti harta.">
    </section>
    <section class="map" aria-label="Pilih bab">
      <div class="map-top"><h2>Peta belajar</h2><span class="small-meta">${icon('flag',17)} ${n} / 60 selesai</span></div>
      <div class="grades" role="group" aria-label="Pilih jenjang">${book.levels.map(l=>`<button aria-label="${l.name}" aria-pressed="${l.grade===g}" data-grade="${l.grade}">${l.grade?'<span>Kelas </span>'+l.grade:'TK B'}</button>`).join('')}</div>
      <div class="play-links">
        <a class="arena-link" href="#/arena/${g}"><span class="cover-art" aria-hidden="true" style="--col:1;--row:0"></span>
          <strong>Arena 3D</strong><span>9 game · 45 misi</span><b>Main ${icon('play',17)}</b></a>
        ${cubeLink(g)}
        <a class="arena-link ruang-link" href="#/ruang/${g}"><img src="/jalur/potret/R${g}.webp" width="64" height="40" alt="" loading="lazy">
          <strong>Ruang &amp; Bentuk</strong><span>Putar, lipat, ukur</span><b>Main ${icon('play',17)}</b></a>
        <a class="arena-link yard-link" href="#/halaman"><img src="/bonus/potret/kado.webp" width="44" height="44" alt="">
          <strong>Halaman</strong><span>Kado dan mainan</span><b>Buka ${icon('right',17)}</b></a>
      </div>
      <div class="chapter-grid tiles">${level.chapters.map(ch=>{
        const n=countDone(ch.worksheets)
        return `<a href="${chapterHref(g,ch.number)}" class="chapter">
          ${sceneArt(ch.worksheets[0],ch.number)}
          <div class="ch-info">
            <div class="eyebrow">Bab ${ch.number}${ch.optional?' · Bonus':''}</div>
            <h3>${escapeText(ch.title)}</h3>
            <div class="step-row">${track(n,10)} <span>${n}/10</span></div>
          </div>
          <div class="go">${icon(n===10?'check':'right',17)}</div>
        </a>`
      }).join('')}</div>
      ${pager()}
    </section>`)
  bindList('map'+g)
}
function back(url,name){
 return `<a href="${url}" class="back">${icon('back',17)} ${escapeText(name)}</a>`
}
function chapter(g,c){
  const ch=indexFor(g,c), level=book.levels[g]
  const n=countDone(ch.worksheets)
  state.grade=g;save()
  page(ch.title,`<section class="narrow chapter-page">
    <div class="task-nav">${back('#/','Peta belajar')}<button class="try-chapter" data-action="discover" data-index="${g*6+c-1}">Coba di rumah</button><span class="small-meta">${n} / 10 selesai</span></div>
    <div class="scene">${sceneArt(ch.worksheets[0],c)}<div><div class="eyebrow">${level.name} &nbsp; / &nbsp; Bab ${c}${ch.optional?' · Bonus':''}</div>
    <h1>${escapeText(ch.title)}</h1><p>${escapeText(ch.goal)}</p>
    ${listen(ch.title+'. '+ch.goal+' Pilih satu lembar untuk mulai berlatih.')}</div></div>
    ${track(n,10)}
    ${tracks[g].chapter===c?cubeLink(g):''}
    <div class="sheet-list tiles">${ch.worksheets.map((id,j)=>{
      const s=book.worksheets[id],entry=state.sheets[id]
      return `<a class="sheet-item ${completed(id)?'done':''}" href="${sheetHref(id)}">
        <span class="num">${completed(id)?icon('check'):String(j+1).padStart(2,'0')}</span>
        <div><h3>${escapeText(s.title)}</h3><small>${escapeText(book.types[s.kind])} · Hal. ${s.page}</small></div>
        <span class="stage">${completed(id)?'Selesai':entry?.updated?'Lanjutkan':''}</span>${icon('right',18)}</a>`
    }).join('')}</div>${pager()}</section>`)
  bindList(chapterHref(g,c))
}
function nextRoute(s){
  const list=gradeIds(s.grade)
  const n=list.indexOf(s.id)
  const next=list[n+1]
  return next?`<a class="btn" href="${sheetHref(next)}">${s.sheet===10?'Bab berikutnya':'Lembar berikutnya'} ${icon('arrow',18)}</a>`:
    `<a class="btn" href="#/peta/${s.grade}">Lihat peta ${icon('map',17)}</a>`
}
function feedback(s,entry){
  const out=$('#outcome')
  if(!out)return
  out.className=entry.done?'outcome perfect':'outcome'
  out.replaceChildren()
  if(entry.score===undefined||(!entry.done&&s.kind!=='match'&&(entry.current||0)<s.questions.length-1))return
  const remaining=s.questions.filter(q=>!entry.results?.[q.id])
  out.innerHTML=`<div>${icon(entry.done?'star':'flag',18)}
    <strong>${entry.score} dari ${s.questions.length} benar.</strong>
    ${entry.done?'<span>Alhamdulillah!</span>':s.kind!=='match'?'<button data-review>Ke soal '+(s.questions.indexOf(remaining[0])+1)+icon('right',15)+'</button>':'<span>Coba lagi.</span>'}</div>`
}
// One reason and one next step. Without a link, the next step is on this very page.
function gate({alasan,ke,tombol,boleh}){
  return ke?`<a class="gate${boleh?' open':''}" href="${ke}"><span>${alasan}</span><b>${tombol} ${icon(boleh?'play':'right',16)}</b></a>`:
    `<p class="gate">${alasan}</p>`
}
function exercises(s){
  const g=s.grade,ch=indexFor(g,s.chapter),num=s.sheet,picture=images[s.id]
  state.grade=g
  const instruction=screenInstruction(s)
  const hint=screenHint(s)
  const entry=state.sheets[s.id]??={answers:{}}
  save()
  const paired=s.kind==='match'
  const count=paired?1:s.questions.length
  let current=Number.isInteger(entry.current)&&entry.current>=0&&entry.current<count?entry.current:0
  let step=0
  positions.set(chapterHref(g,s.chapter),num-1)
  positions.set('map'+g,s.chapter-1)
  page(s.title,`<section class="narrow task paged">
    <div class="lesson">
      <div class="task-nav">${back(chapterHref(g,s.chapter),ch.title)}
        <button class="sheet-code" aria-haspopup="dialog">Hal. ${s.page} ${icon('menu',16)}</button>
      </div>
      <div class="task-title${picture?' illustrated':''}">
        ${sceneArt(s.id,s.chapter)}
        <div class="eyebrow">${book.levels[g].name} · Bab ${s.chapter} · Lembar ${num}/10</div>
        <h1>${escapeText(s.title)}</h1>
        <div class="directions"><p>${escapeText(instruction)}</p></div>
      </div>
      <div class="tools">
        ${listen(instruction)}
        <button class="clue" aria-haspopup="dialog">${icon('help',18)} Petunjuk</button>
        ${visualExample(picture,s.id)}
      </div>
    </div>
    <div class="task-body">
      <div class="position${count===1?' single':''}">
        <button id="numbers" aria-haspopup="dialog"></button>
        <span class="track" aria-hidden="true"><span></span></span>
        ${tracks[g].chapter===s.chapter?cubeLink(g,num):''}
      </div>
      <div id="problems"></div>
      <div id="outcome" role="status" aria-live="polite"></div>
      ${num===10?'<div id="gate" aria-live="polite"></div>':''}
    </div>
    <nav class="task-actions" aria-label="Navigasi soal">
      <button class="turn-prev" data-question="back" aria-label="Soal sebelumnya">${icon('back',21)} <span>Sebelumnya</span></button>
      <button class="btn" aria-label="Periksa jawaban" data-action="submit">${icon('check',19)} Periksa</button>
      <button class="turn-next" data-question="next">Berikutnya ${icon('arrow',18)}</button>
      <div id="advance"></div>
    </nav>
  </section>`)
  const prev=$('[data-question=back]'),next=$('[data-question=next]'),numbers=$('#numbers')
  const btn=$('[data-action="submit"]')
  const speaker=$('.lesson .listen')
  function narrate(){
    speaker.dataset.ucap=narasiSoal(s,current,instruction)
    sound.narrate(speaker,questionVoice(s))
  }
  const previousLink=num>1?back(sheetHref(ch.worksheets[num-2]),'Lembar sebelumnya'):back(chapterHref(g,s.chapter),'Daftar lembar')
  // Show the same next step as the map at the end of sheet 10.
  function doorway(){
    if(num!==10||current!==count-1||entry.score===undefined)return null
    const way=akses(g,s.chapter)
    if(way.boleh)return way
    if(nilaiLembar(s,entry).final)return way.ke===sheetHref(s.id)?{alasan:way.alasan}:way
    const n=s.questions.findIndex(q=>entry.kosong?.includes(q.id))+1
    return {alasan:n?count===1?'Masih ada kotak yang kosong. Ayo isi dulu.':`Soal ${n} masih kosong. Ayo isi dulu.`:
      'Ketuk Periksa untuk menyimpan nilai lembar ini.'}
  }
  // A chapter finished in another order still ends there. Offer the way back until the journey starts.
  function chapterEnds(){
    if(num===10||entry.score===undefined)return false
    const {nilai,status}=akses(g,s.chapter)
    return nilai.lengkap&&(status==='terkunci'||status==='siap')
  }
  function display(){
    const last=current===count-1,ends=last&&chapterEnds(),onward=last&&(entry.done||ends)
    if(!paired)document.querySelectorAll('#problems [data-question-id]').forEach((card,i)=>{card.hidden=i!==current})
    numbers.innerHTML=(paired?s.questions.length+' pasangan':'Soal '+(current+1)+' / '+count)+' '+icon('menu',15)
    numbers.setAttribute('aria-label',(paired?'Lihat lembar':'Soal '+(current+1)+' dari '+count+', pilih nomor soal'))
    $('.position .track span').style.width=percent(current+1,count)+'%'
    prev.hidden=count===1
    prev.disabled=current===0
    next.hidden=last
    $('#advance').innerHTML=ends?`<a class="btn" data-end href="${sheetHref(ch.worksheets[9])}" aria-label="Kembali ke akhir Lembar 10">Akhir Lembar 10 ${icon('flag',17)}</a>`:nextRoute(s)
    $('#advance').hidden=!onward
    btn.classList.toggle('primary',last&&!onward)
    if(!btn.disabled)btn.innerHTML=icon('check',19)+(last&&!onward?' Periksa jawaban':' Periksa')
    if(num===10){
      const way=doorway()
      $('#gate').innerHTML=way?gate(way):''
    }
    $('#problems').scrollTop=0
  }
  $('#advance').onclick=e=>{
    if(!e.target.closest('[data-end]'))return
    const id=ch.worksheets[9]
    state.sheets[id].current=book.worksheets[id].questions.length-1
    save()
  }
  function turn(index){
    if(index<0||index>=count)return
    step++
    sound.stop()
    if(!sound.teacher)sound.play('tap')
    current=index
    entry.current=index
    save()
    feedback(s,entry)
    display()
    const card=$('#problems [data-question-id]:not([hidden])')
    if(card){card.tabIndex=-1;card.focus({preventScroll:true})}
    $('#problems').scrollTop=0
    narrate()
  }
  prev.onclick=()=>turn(current-1)
  next.onclick=()=>turn(current+1)
  $('.clue').onclick=()=>{
    showDialog('Petunjuk',`<p>${escapeText(hint)}</p>${listen(hint,'Dengar petunjuk')}`)
    sound.narrate(panel.querySelector('.listen'))
  }
  function sheetMenu(){
    showDialog('Lembar '+num+' dari 10',`
    <p>${s.id} · Halaman ${s.page}</p>
    <div class="app-menu">
      <button data-action="discover" data-index="${g*6+s.chapter-1}">${icon('star',17)} Coba di rumah · Hlm. ${486+g*6+s.chapter}</button>
      ${previousLink}${nextRoute(s)}
      <button data-action="retry">${icon('reset',17)} Ulangi lembar</button>
      ${back(chapterHref(g,s.chapter),'Pilih lembar lain')}
    </div>`)
    $('[data-action="retry"]').onclick=retry
  }
  $('.sheet-code').onclick=sheetMenu
  numbers.onclick=()=>{
    if(count===1)return sheetMenu()
    showDialog('Pilih soal',`<div class="jump-grid">${s.questions.map((q,i)=>{
      const status=entry.results?.[q.id]
      return `<button data-jump="${i}" aria-current="${i===current?'step':'false'}" class="${status===true?'right':status===false?'wrong':''}">${i+1} ${status===undefined?'':icon(status?'check':'reset',16)}</button>`
    }).join('')}</div>`)
    for(const b of panel.querySelectorAll('[data-jump]'))b.onclick=()=>{hideDialog();turn(Number(b.dataset.jump))}
  }
  $('#outcome').onclick=e=>{
    if(e.target.closest('[data-review]'))turn(s.questions.findIndex(q=>!entry.results?.[q.id]))
  }
  function update(id,value){
    sound.stop()
    const hadScore=entry.score!==undefined
    entry.answers[id]=value
    entry.revisi=(entry.revisi??0)+1
    delete entry.final
    if(entry.results)delete entry.results[id]
    delete entry.score
    entry.done=false
    entry.updated=Date.now()
    save()
    feedback(s,entry)
    if(hadScore)display()
  }
  const draw=()=>{
    const problems=$('#problems')
    renderLatihan(problems,s,entry.answers,update,{...entry.results},picture)
    for(const prompt of problems.querySelectorAll('.ln-prompt')){
      const lead=prompt.closest('.ln-story-lead')||prompt
      lead.insertAdjacentHTML('afterend',listen(prompt.textContent,'Dengar soal'))
    }
    for(const work of problems.querySelectorAll('.ln-work')){
      const summary=work.querySelector('summary')
      summary.onclick=event=>{
        event.preventDefault()
        const field=work.querySelector('textarea')
        showDialog('Ruang coret',`<textarea class="scratch" rows="5" aria-label="Catatan sementara" placeholder="Tulis langkah hitungmu di sini."></textarea>
          <p class="sound-note">Catatan ini hilang saat lembar ditutup.</p>
          <button class="btn wide" data-action="dismiss">Kembali ke soal</button>`)
        const scratch=$('.scratch')
        scratch.value=field.value
        scratch.oninput=()=>{
          field.value=scratch.value
          field.dispatchEvent(new Event('input'))
        }
        scratch.focus()
      }
      work.open=false
    }
  }
  draw()
  display()
  feedback(s,entry)
  narrate()
  if(num===10)refresh=display
  // The server lists empty answers too: a chapter needs every sheet filled in, not every answer right.
  const request=()=>JSON.stringify({id:s.id,answers:entry.answers,detail:true})
  btn.onclick=async()=>{
    if(btn.disabled)return
    sound.stop()
    if(!navigator.onLine){$('#outcome').textContent='Kamu sedang offline. Periksa lagi setelah tersambung ke internet.';return}
    const generation=sound.generation
    sound.prepare()
    const checked=step,revision=entry.revisi??0
    const payload=request()
    btn.disabled=true;btn.textContent='Memeriksa…'
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),13000)
    try{
      const response=await fetch('/api/check',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,signal:controller.signal})
      if(!response.ok)throw new Error('check failed')
      const data=await response.json()
      if(!btn.isConnected||step!==checked||controller.signal.aborted)return
      if(revision!==(entry.revisi??0)||payload!==request()){toast('Jawaban berubah. Tekan Periksa jawaban sekali lagi.');return}
      if(data.total!==s.questions.length||!s.questions.every(q=>typeof data.results?.[q.id]==='boolean')||
        data.correct!==s.questions.filter(q=>data.results[q.id]).length)throw new Error('invalid worksheet result')
      // A check mid-worksheet must not mark the unseen questions wrong.
      entry.results=paired||current===count-1||data.correct===s.questions.length?data.results:
        {...entry.results,[s.questions[current].id]:data.results[s.questions[current].id]}
      entry.score=data.correct;entry.done=data.correct===s.questions.length
      entry.kosong=data.empty?.filter(id=>id in entry.results)
      if(!entry.kosong?.length)delete entry.kosong
      if((paired||current===count-1)&&Array.isArray(data.empty)){
        entry.revisi=revision
        if(data.empty.length)delete entry.final
        else entry.final={benar:data.correct,total:data.total,revisi:revision}
      }
      entry.updated=Date.now()
      save();draw();feedback(s,entry)
      if(generation===sound.generation&&!panel.open){
        const voice=feedbackVoice(s,current,entry.answers,data),way=doorway()
        if(way)voice.follow=[voice.follow,way.alasan,way.ke&&`Ketuk ${way.tombol}.`].filter(Boolean).join(' ')
        sound.result(speaker,voice)
      }
    }catch{
      if(btn.isConnected)$('#outcome').textContent='Pemeriksaan belum berhasil. Pastikan koneksimu aktif, lalu coba lagi.'
    }finally{
      clearTimeout(timeout)
      btn.disabled=false
      if(btn.isConnected)display()
    }
  }
  function retry(){
    showDialog('Ulangi lembar ini?',`<p>Jawaban dan hasil di lembar ini akan dihapus. Lembar lain tetap tersimpan.</p><div class="modal-actions"><button class="btn outline" data-action="dismiss">Batal</button><button class="btn" id="again">Ya, ulangi</button></div>`)
    $('#again').onclick=()=>{delete state.sheets[s.id];save();hideDialog();route()}
  }
}


function stopScan(){
  sound.stop()
  modalTicket++
  stopCamera?.()
  stopCamera=null
}
function hideDialog(){
  stopScan()
  if(panel.open)panel.close()
}
function showDialog(title,body){
  stopScan()
  panel.innerHTML=`<div class="modal-title"><h2 id="panel-title">${title}</h2><button class="plain round" aria-label="Tutup" data-action="dismiss">${icon('close')}</button></div>${body}<div id="dialog-alert" role="status"></div>`
  if(!panel.open)panel.showModal()
}
function lookup(value){
  let raw=String(value).trim().toUpperCase()
  if(/^[0-9]{1,3}$/.test(raw)){
    raw=Object.values(book.worksheets).find(s=>s.page===Number(raw))?.id??''
  }
  return cariLembar(book,raw)
}
function extension(index) {
  const {game,n}=experiments[index]
  return '#/'+(game==='pulau'?'pulau':'main/'+game)+'/'+Math.floor(index/6)+'/'+n
}
function experiment(index,step=0){
  const card=experiments[index]
  if(!card){toast('Percobaan belum termuat. Coba buka ulang saat online.');return}
  const text=[card.a,card.b,card.reflect][step]
  const heading=['Coba dulu','Ubah satu hal','Apa yang kamu temukan?'][step]
  const tools=step===0?'<p>Siapkan '+escapeText(card.tools)+'.</p>':''
  const next=step===2?`<a class="btn" href="${extension(index)}">Main di Arena ${icon('right',17)}</a>`:
    `<button class="btn" id="test-next">${step?'Bandingkan':'Coba lagi'} ${icon('right',17)}</button>`
  showDialog(escapeText(card.title),`<small>Hlm. ${487+index} · ${step+1} / 3</small>${tools}
    <p><strong>${heading}</strong><br>${escapeText(text)}</p>
    <div class="modal-actions">${listen((step?'':'Siapkan '+card.tools+'. ')+text)}
    ${step?'<button id="test-back" class="btn outline">Kembali</button>':''}${next}</div>`)
  if(step)$('#test-back').onclick=()=>experiment(index,step-1)
  if(step<2)$('#test-next').onclick=()=>experiment(index,step+1)
}
function useCode(raw){
  const code=String(raw).trim()
  const id=codeId(code)
  if(id){hideDialog();openLesson('#/jelajah/'+id);return true}
  if(/^\d{3}$/.test(code)&&experiments[Number(code)-487]){
    experiment(Number(code)-487)
    return true
  }
  // Accept only the exact published destinations printed on the experiment cards.
  const i=experiments.findIndex((_,j)=>code==='https://arkana-kids.maple-eagle-2476.chatgpt.site/'+extension(j))
  if(i>=0){hideDialog();openLesson(extension(i));return true}
  const s=lookup(raw)
  if(!s)return false
  hideDialog()
  const path=sheetHref(s.id)
  openLesson(path)
  return true
}
// Keep the first utterance in the tap handler for mobile audio policies.
// Back/forward and external QR links still enter through the regular router.
// Gambar laut dan gayanya dimuat bersamaan dengan kode peta, supaya pulau, awan dan namanya tampil sekaligus.
// Kalau gambarnya macet, peta tetap terbuka setelah 4 detik dan pulaunya menyusul.
const lautPeta={}
function alamatLaut(semua){
  if(semua)return
  try{if(JSON.parse(journal.getItem('arkana.peta.v1'))?.mode==='daftar')return}catch{/* catatan rusak dianggap kosong */}
  return innerWidth/(innerHeight-175)>1.2?'/assets/peta.webp':'/assets/peta-tegak.webp'
}
function gambarPeta(src){
  if(!src)return
  const gambar=lautPeta[src]??=Object.assign(new Image(),{src})
  return Promise.race([gambar.decode().catch(()=>{delete lautPeta[src]}),new Promise(ok=>setTimeout(ok,4000))])
}
const gayaPeta=()=>import('./petualangan/lingkungan.mjs').then(m=>m.muatGaya('/peta/peta.css'))
function openLesson(path){
  if(location.hash!==path)history.pushState(null,'',path)
  route()
}
function scanPanel(useCamera){
  showDialog(useCamera?'Pindai QR buku':'Masukkan kode',`
  ${useCamera?`<div class="video-box"><video playsinline muted id="preview" aria-label="Tampilan kamera"></video>${icon('scan',62)}</div>
  <p id="scan-status" role="status"></p>
  <div class="modal-actions">
    <button class="btn outline" data-action="scan">${icon('reset',17)} Pindai lagi</button>
    <button class="btn" id="pick-photo">${icon('photo',18)} Pilih foto</button>
    <input id="file" type="file" hidden accept="image/*">
  </div>
  <p class="note">Foto diproses di perangkat ini.</p><hr>`:'<p>Kode latihan ada di samping QR di bagian bawah lembar. Kamu juga bisa mengetik nomor halaman, kode IPA seperti S4-F, atau kode Tauhid seperti A0.</p>'}
  <form id="manual">
  <label for="code">Kode atau nomor halaman</label>
  <input id="code" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="JA1-TK-01-01 atau 11" spellcheck="false" required>
  <p role="alert" id="invalid"></p>
  <button class="btn wide">Buka latihan ${icon('arrow')}</button>
  </form>${useCamera?'':'<button data-action="scan" class="text-btn wide">Pindai kode QR</button>'}`)
  $('#manual').onsubmit=e=>{
    e.preventDefault()
    if(!useCode($('#code').value)){
      $('#invalid').textContent='Lembar belum ditemukan. Coba kode atau nomor halaman latihan yang lain.'
      $('#code').focus()
    }
  }
  if(!useCamera){$('#code').focus();return}
  const video=$('#preview'),status=$('#scan-status')
  const ticket=modalTicket
  stopCamera=startScanner(video,text=>{
    if(ticket===modalTicket&&!useCode(text))status.textContent='QR ini tidak cocok dengan buku Jejak Angka edisi 1. Pilih Pindai lagi.'
  },msg=>{if(ticket===modalTicket)status.textContent=msg})
  $('#pick-photo').onclick=()=>$('#file').click()
  $('#file').onchange=async e=>{
    const file=e.target.files?.[0];if(!file)return
    stopScan()
    const now=modalTicket
    status.textContent='Membaca foto…'
    try{
      const code=await readImage(file)
      if(now===modalTicket&&!useCode(code))status.textContent='QR pada foto tidak cocok dengan buku ini.'
    }catch(error){if(now===modalTicket)status.textContent=error.message}
    finally{e.target.value=''}
  }
}
// A closed door never downloads the game. It says why, and offers the one next step.
function door(g,c,failed){
  const {judul}=episode[idEpisode(g,c)],{alasan,ke,tombol,boleh,nilai}=akses(g,c)
  const reason=failed?'Perjalanan ini belum bisa dibuka. Periksa koneksimu, lalu coba lagi.':alasan
  const action=failed?`<button class="btn" data-action="reload">${icon('reset',18)} Coba lagi</button>`:
    `<a class="btn" href="${ke}">${tombol} ${icon(boleh?'play':'arrow',18)}</a>`
  refresh=failed?null:()=>door(g,c)
  document.body.dataset.view='pintu'
  page(judul,`<section class="narrow door">
    <div class="task-nav">${back('#/arena/'+g,'Arena 3D')}</div>
    <div class="door-card">
      <div class="porthole">${sceneArt(indexFor(g,c).worksheets[0],c)}</div>
      <div class="eyebrow">${book.levels[g].name} · Bab ${c}</div>
      <h1>${judul}</h1>
      ${failed?'':`<div class="lamps" aria-hidden="true">${nilai.rincian.map(r=>`<i${r.final?' class="lit"':''}></i>`).join('')}</div>`}
      <p>${reason}</p>
      <div class="door-actions">${listen(`${judul}. ${reason} Ketuk ${failed?'Coba lagi':tombol}.`)}${action}</div>
    </div>
  </section>`)
  // A pasted link has no tap yet, so the browser would refuse to speak. Dengarkan is right there.
  if(navigator.userActivation?.hasBeenActive!==false)sound.narrate($('.door .listen'))
}
async function adventure(g,c,turn){
  state.grade=g
  save()
  if(!akses(g,c).boleh)return door(g,c)
  page(episode[idEpisode(g,c)].judul,tunggu('Menyiapkan perjalanan…'))
  try{
    const {mainkan}=await import('./petualangan/main.mjs')
    if(turn!==navigation)return
    if(!akses(g,c).boleh)return door(g,c)
    // Loading a deep link is not a start. The game records access when the child starts playing.
    const game=await mainkan(idEpisode(g,c),{buku:book,catatan:state.sheets,page,icon,sound,showDialog,toast,simpanan,akses})
    if(turn===navigation)arena=game
    else game?.destroy()
  }catch(error){
    console.error(error)
    if(turn===navigation)door(g,c,true)
  }
}
// Everything the Arena and the journal borrow from this page.
const services=()=>({book,cubes:cubeRecords,page,icon,pager,paginate,sound,listen,showDialog,toast,simpanan,catatan:state.sheets,akses,hadiah})
async function journalPanel(){
  const turn=navigation
  if(!book)return
  try{
    const {bukaJurnal}=await import('./petualangan/jurnal.mjs')
    if(navigation===turn)await bukaJurnal(services(),state.grade)
  }catch(error){
    console.error(error)
    toast('Jurnal belum bisa dibuka. Coba lagi saat tersambung internet.')
  }
}
// Arena membaca halaman sebelumnya untuk memilih modenya, jadi layar tunggunya menutupi, bukan mengganti.
function tutup(teks){
  main.insertAdjacentHTML('beforeend',tunggu(teks,'muat-tutup'))
  main.lastElementChild.style.top=Math.max(0,$('.top').getBoundingClientRect().bottom)+'px'
}
async function route(){
  if(!book)return
  hideDialog()
  const turn=++navigation
  const path=location.hash.slice(1)
  const play=path.match(/^\/pulau\/([0-6])\/([1-5])$/)
  const hub=path.match(/^\/arena(?:\/([0-6]))?$/)
  const game=path.match(/^\/main\/([a-z]+)\/([0-6])\/([1-5])$/)
  const trip=path.match(/^\/petualangan\/([0-6])\/([1-6])$/)
  const buatLima=path==='/neraca',dual=path==='/dua'
  const kila=path.match(/^\/peta(?:\/([0-6]|semua))?$/)
  if(path==='/kemajuan'){location.replace('#/peta/semua');return}
  arena?.destroy()
  arena=null
  refresh=null
  if(!play && island){island.destroy();island=null}
  $('#gift').hidden=true
  $('#learn-link').setAttribute('aria-current',kila?'false':'page')
  $('#progress-link').setAttribute('aria-current',kila?'page':'false')
  const chapterMatch=path.match(/^\/bab\/([0-6])\/([1-6])$/)
  const sheet=path.startsWith('/latihan/')&&cariLembar(book,path.slice(9))
  document.body.dataset.view=buatLima||dual?'neraca':hub||game?'arena':play?'island':trip?'petualangan':chapterMatch?'chapter':sheet?'task':kila?'kila':'home'
  $('#home-link').setAttribute('aria-current',kila?'false':'page')
  const laut=kila&&alamatLaut(kila[1]==='semua')
  // Episode dan meja 3D (S, T) masih punya tahap sesudah ini, jadi bilahnya disisakan.
  if(!trip||akses(Number(trip[1]),Number(trip[2])).boleh){
    muatkan([...akarRute(path,id=>hadiah.terbuka(id)),...(buatLima?['/neraca.mjs']:dual?['/dua.mjs']:[]),...(laut?[laut]:[])],trip?70:/^\/jelajah\/[ST]/.test(path)?55:92)
  }
  if(path==='/jurnal'){
    home()
    await journalPanel()
  }else if(/^\/(ipa|tauhid|bahasa|ruang|tilawah|jelajah|lembar|tanda|jurnal)(\/|$)/.test(path)){
    document.body.dataset.view='jalur'
    page('Arkana Kids',tunggu('Membuka peta…'))
    try{
      const {openPath}=await import('./jalur/jalur.mjs')
      if(turn!==navigation)return
      arena=openPath({path,main,page,icon,sound,toast,openLesson,escapeText})
    }catch(error){
      console.error(error)
      if(turn===navigation)page('Arkana Kids','<p class="loading">Peta belum tersedia. Coba lagi saat online. <a class="back" href="#/">Kembali</a></p>')
    }
  }else if(/^\/(halaman|pintu|bonus|cerita)(\/|$)/.test(path)){
    document.body.dataset.view='bonus'
    page('Halaman',tunggu('Menyiapkan halaman…'))
    try{
      const {openBonus}=await import('./bonus/bonus.mjs')
      if(turn!==navigation)return
      arena=openBonus({path,main,sound,toast,hadiah,openLesson,escapeText,showDialog,hideDialog})
    }catch(error){
      console.error(error)
      if(turn===navigation)page('Halaman','<p class="loading">Halaman belum bisa dibuka. Coba lagi saat online. <a class="back" href="#/">Kembali</a></p>')
    }
  }else if(kila){
    if(kila[1]&&kila[1]!=='semua'){state.grade=Number(kila[1]);save()}
    page('Peta',tunggu('Menyalakan helikopter…'))
    try{
      const [{openPeta}]=await Promise.all([import('./peta/peta.mjs'),gayaPeta(),gambarPeta(laut)])
      if(turn!==navigation)return
      arena=openPeta({...services(),main,g:state.grade,semua:kila[1]==='semua',sheets:state.sheets,storage:journal,openLesson,escapeText})
    }catch(error){
      console.error(error)
      if(turn===navigation)page('Peta','<p class="loading">Peta belum bisa dibuka. Coba lagi saat online. <a class="back" href="#/">Kembali</a></p>')
    }
  }else if(buatLima||dual){
    try{
      tutup('Menyiapkan timbangan…')
      const {balanceGame}=dual?await import('./dua.mjs'):await import('./neraca.mjs')
      if(turn!==navigation)return
      arena=balanceGame({page,icon,sound,grade:state.grade})
    }catch(error){
      console.error(error)
      if(turn===navigation)page('Timbang Tepat','<p class="loading">Permainan belum bisa dibuka. <a class="back" href="#/arena">Kembali ke arena</a></p>')
    }
  }else if(hub||game){
    const g=Number(game?.[2]??hub?.[1]??state.grade)
    state.grade=g
    save()
    try{
      tutup('Menyiapkan arena…')
      const {lobby,playGame}=await import('./arena.mjs')
      if(turn!==navigation)return
      arena=hub?lobby(g,services()):playGame(game[1],g,Number(game[3]),services())
    }catch(error){
      console.error(error)
      if(turn===navigation)page('Arena 3D','<p class="loading">Permainan belum bisa dibuka. <a class="back" href="#/">Kembali ke peta</a></p>')
    }
  }else if(play){
    const g=Number(play[1]), step=Number(play[2])
    state.grade=g
    save()
    if(!island){
      const fromArena=!!main.querySelector('.lobby')
      page('Pulau Kubus','<section id="island">'+tunggu('Menyiapkan papan…')+'</section>')
      try{
        const {openIsland}=await import('./pulau.mjs')
        if(turn!==navigation)return
        island=openIsland($('#island'),book,cubeRecords,saveCubes,icon,{sound,listen,fromArena})
        island.select(g,step)
        island.enhance()
      }catch{
        if(turn===navigation)page('Pulau Kubus','<p class="loading">Papan belum bisa dibuka. <a class="back" href="#/">Kembali ke peta</a></p>')
      }
    }else{
      island.select(g,step)
      $('#cube-prompt').focus({preventScroll:true})
    }
  }else if(trip)await adventure(Number(trip[1]),Number(trip[2]),turn)
  else if(chapterMatch)chapter(Number(chapterMatch[1]),Number(chapterMatch[2]))
  else if(sheet)exercises(sheet)
  else{
    if(path&&path!=='/')history.replaceState(null,'','#/')
    home()
  }
  window.scrollTo(0,0)
  kabarKado()
}
$('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView()})
panel.addEventListener('cancel', stopScan)
panel.addEventListener('click', e=>{
  const r=panel.getBoundingClientRect()
  if(e.target===panel && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))hideDialog()
})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
window.addEventListener('appinstalled',()=>{$('#install').hidden=true;installEvent=null;toast('Arkana Kids terpasang.')})
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('#install').hidden=true
document.addEventListener('click',async event=>{
  const btn=event.target.closest('button')
  if(btn?.hasAttribute('data-tilawah'))return sound.tilawah(btn)
  if(!btn){
    const link=event.target.closest('a[href^="#/"]')
    if(link&&(['#/neraca','#/dua'].includes(link.hash)||/^#\/(latihan|pulau|main|arena|petualangan|jelajah|tanda|jurnal|ipa|tauhid|bahasa|ruang|bonus|cerita|peta)\//.test(link.hash)||['#/halaman','#/peta'].includes(link.hash))&&!event.defaultPrevented&&
        !event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0){
      event.preventDefault()
      sound.prepare()
      openLesson(link.hash)
      return
    }
    if(link){sound.stop();sound.play('tap');if(panel.open)hideDialog()}
    return
  }
  if(btn.hasAttribute('data-jalur-menu'))return listenMenu(btn,sound)
  const {action,grade,level}=btn.dataset
  if(btn.hasAttribute('data-ucap')){
    if(panel.open&&$('#sound-error'))$('#sound-error').textContent=''
    sound.speak(btn)
    return
  }
  if(action==='sound')soundPanel()
  if(action==='teacher'){
    sound.toggleTeacher()
    btn.setAttribute('aria-checked',sound.teacher)
    $('#sound-error').textContent=''
  }
  if(action==='discover')experiment(Number(btn.dataset.index))
  if(action==='menu')menuPanel()
  if(action==='journal')journalPanel()
  if(action==='preview'){
    $('#sound-error').textContent=''
    sound.preview()
  }
  if(action==='effects'){
    sound.toggle()
    btn.setAttribute('aria-checked',sound.enabled)
    $('[data-action="preview"]').disabled=!sound.enabled
    $('#sound-error').textContent=''
  }
  if(btn.dataset.speed){
    sound.setSlow(btn.dataset.speed==='slow')
    panel.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
  }
  if(grade!==undefined||btn.classList.contains('ln-btn')||btn.classList.contains('clue')||action==='example')sound.play('tap')
  if(grade!==undefined){
    state.grade=Number(grade);save()
    home()
    const chosen=$(`[data-grade="${grade}"]`)
    chosen.focus({preventScroll:true})
  }
  if(level!==undefined){state.grade=Number(level);save();location.hash='#/'}
  if(action==='dismiss')hideDialog()
  if(action==='example'){
    const picture=images[btn.dataset.sheet]
    if(!picture)return
    showDialog('Contoh',`<div class="demo-viewport" role="region" aria-label="Gambar contoh" tabindex="0">
      <img src="${escapeText(picture.demo)}" width="1024" height="120" alt="${escapeText(picture.alt)}">
    </div>
    <p class="demo-note">Geser gambar ke samping untuk melihat seluruh contoh.</p>`)
  }
  if(action==='scan'||action==='code'){
    if(!book){toast('Tunggu sebentar hingga buku terbuka.');return}
    scanPanel(action==='scan')
  }
  if(action==='install'){
    if(installEvent){
      const requested=installEvent;installEvent=null
      try{await requested.prompt();return}catch{/* manual steps below */}
    }
    showDialog('Pasang Jejak Angka',`<p><strong>iPhone atau iPad</strong><br>Buka di Safari, ketuk Bagikan, lalu pilih Tambah ke Layar Utama.</p>
    <p><strong>Android atau komputer</strong><br>Di menu browser, pilih Instal aplikasi atau Tambahkan ke layar utama jika tersedia.</p>
    <p class="note">Buka aplikasi sekali saat online sebelum bepergian.</p>`)
  }
  if(action==='help')showDialog('Cara menggunakan',`<p><strong>Dari buku cetak</strong><br>Pindai QR pada satu lembar. Jika kamera tidak tersedia, pilih foto atau ketik kodenya. Ketuk nomor halaman di lembar, lalu pilih Coba di rumah. Untuk langsung ke percobaan, masukkan nomor halaman 487 sampai 528.</p>
    <p><strong>Tanpa buku</strong><br>Pilih jenjang, bab, dan lembar di Peta belajar. Bab 4–6 untuk TK B adalah pengayaan bersama pendamping.</p>
    <p><strong>Arena 3D</strong><br>Pilih jenjang dan permainan. Ketuk benda untuk bermain atau geser untuk memutarnya. Pilih Petunjuk jika perlu bantuan. Setiap misi yang selesai mendapat satu bintang. Permainan dan bintang tersimpan di perangkat ini.</p>
    <p><strong>Pulau Kubus</strong><br>Susun kubus di papan. Tekan Atas untuk melihat papan dari atas. Untuk memakai keyboard, pilih 2D. Hasil misi dapat diperiksa saat offline.</p>
    <p><strong>Menyimpan latihan</strong><br>Isi semua soal lalu ketuk Periksa di akhir lembar saat online. Jawaban benar semua mendapat bintang. Bab pertama langsung bisa dimainkan. Bab berikutnya perlu 10 lembar lengkap dengan rata-rata minimal 80 dan petualangan sebelumnya tamat.</p>
    <p>Jawaban dan progres tersimpan di browser ini. Data lokal bisa diubah dan tidak tersinkron ke akun atau perangkat lain.</p>
    <button data-action="install" class="btn outline wide">${icon('download')} Pasang aplikasi</button>`)
  if(action==='reload')location.reload()
})
window.addEventListener('hashchange',route)
document.addEventListener('click',e=>{
  if(sound.reciting&&e.target.closest('button:not([data-tilawah]),a,summary'))sound.stop()
},true)
window.addEventListener('pagehide',()=>sound.pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.pause()})
window.addEventListener('online',connection)
window.addEventListener('offline',connection)
connection()
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(()=>toast('Mode offline belum tersedia. Periksa koneksimu.'))
}
async function start(){
  try {
    const [response,labs]=await Promise.all([fetch('/buku.json'),fetch('/percobaan.json').catch(()=>null)])
    if(!response.ok)throw new Error()
    book=await response.json()
    if(migrasiNilai(book,state))save()
    if(labs?.ok)experiments=await labs.json().catch(()=>[])
    route()
  }catch{
    main.innerHTML='<div class="loading"><p>Buku belum bisa dibuka. Periksa koneksi internetmu.</p><button class="btn" data-action="reload">Coba lagi</button></div>'
  }
}
menusWithGamepad()
if(new URLSearchParams(location.search).get('ukur')==='1'){
  import('./performa.mjs').then(m=>m.pasangUkur()).catch(()=>toast('Alat ukur belum tersedia.')).finally(start)
}else start()
