// Pintu masuk Halaman, bonus dan cerita. Modul ini mengurus rangka layar, takarir, suara dan pembersihan; isinya di modul masing-masing.
import {alamatPintu,cerita,infoMainan,permainan,pintu,rakCerita} from './daftar.mjs'
import {inggrisKah,pilihBahasa,ucapan} from './bahasa.mjs'
import {buatBunyi} from './bunyi.mjs'
import {muatGaya} from '../petualangan/lingkungan.mjs'
import {tunggu} from '../muat.mjs'

const nama={kila:'Kila',tera:'Tera',lipat:'Lipat',guru:''}
const gambar={
  kado:'M3 9h18v4H3Zm2 4h14v8H5Zm7-4v12M12 9C7 9 6 3 9 3s3 6 3 6 0-6 3-6 2 6-3 6',
  kunci:'M14.5 9.5a5 5 0 1 1-4.7-6.7 5 5 0 0 1 4.7 6.7L21 16v4h-4v-3h-3v-3l-2-2M8.5 7h.1',
  gembok:'M6 11h12v10H6ZM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',bulan:'M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z',
  matahari:'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0-5v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  kotak:'M3 7l9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4m-9 4v10',pintu:'M6 21V3h12v18M3 21h18m-7-9h.1',ulang:'M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6',
  main:'M6 4l13 8-13 8Z',jeda:'M7 5v14M17 5v14',kiri:'m15 5-7 7 7 7',kanan:'m9 5 7 7-7 7',suara:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8',tutup:'M5 5l14 14M19 5 5 19',tambah:'M12 5v14M5 12h14',kurang:'M5 12h14',bintang:'m12 2 3 6.5L22 10l-5 5 1.2 7L12 18.5 5.8 22 7 15l-5-5 7-1.5Z',lampu:'M9 21h6m-5-3h4m-7-8a5 5 0 1 1 8.5 3.5c-1 1-1.5 2-1.5 3.5h-4c0-1.5-.5-2.5-1.5-3.5A5 5 0 0 1 7 10Z'
}
export const ikon=(n,u=22)=>`<svg class="icon" aria-hidden="true" width="${u}" height="${u}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="${gambar[n]}"/></svg>`
export const potret=(id,kelas='')=>`<img class="${kelas}" src="/bonus/potret/${id}.webp" width="240" height="240" alt="" loading="lazy" decoding="async">`

/** Rangka satu layar 3D: tajuk, kanvas, takarir dan bilah bawah. */
function rangka(alat,{judul,pulang='#/halaman',labelPulang='Halaman',mode}){
  const {main,sound,signal}=alat
  document.title=judul+' · Arkana Kids'
  main.innerHTML=`<section class="bn" data-mode="${mode}">
    <canvas class="tiga" aria-label="${judul}" role="img"></canvas>
    <header class="bn-atas"><a class="bn-bulat" href="${pulang}" aria-label="Kembali ke ${labelPulang}">${ikon('kiri')}</a><h1>${judul}</h1><div class="bn-alat"></div></header>
    <div class="bn-kata" role="status" aria-live="polite" hidden><button class="bn-ulang" aria-label="Dengar lagi">${ikon('suara',20)}</button><p></p>${/^(bahasa|cerita|kisah|karya|coba)$/.test(mode)?'':'<button class="bn-lidah"></button>'}</div>
    <div class="bn-bawah"></div><div class="bn-tutup" hidden></div>
    ${tunggu('Menyiapkan…','bn-tunggu')}</section>`
  main.focus({preventScroll:true})
  const el=main.querySelector('.bn'),q=s=>el.querySelector(s),kata=q('.bn-kata'),tombol=q('.bn-ulang')
  let D=null,giliran=0,terakhir=null,sudahi=()=>{}
  const tidur=ms=>new Promise(r=>{const t=setTimeout(r,ms);signal.addEventListener('abort',()=>{clearTimeout(t);r()},{once:true})})
  const L={el,q,kanvas:q('canvas'),alat:q('.bn-alat'),bawah:q('.bn-bawah'),tutup:q('.bn-tutup'),tidur,
    pakai(d){D=d;q('.bn-tunggu')?.remove();el.style.setProperty('--alat',q('.bn-alat').children.length)},
    /** Tampilkan dan ucapkan satu baris, atau fungsi yang membuatnya menurut bahasa yang dipilih. Janjinya selesai saat suaranya selesai, atau setelah cukup waktu untuk membaca. */
    async ucap(baris,{manual=false,simpan=true}={}){
      if(!baris||signal.aborted)return
      const g=++giliran
      if(simpan)terakhir=baris
      if(typeof baris==='function')baris=baris()
      kata.hidden=false;kata.dataset.oleh=baris.role
      kata.querySelector('p').innerHTML=(nama[baris.role]?`<b>${nama[baris.role]}</b> `:'')+alat.escapeText(baris.text)
      D?.bicara(baris.role)
      // Baris tanpa rekaman tetap diberi waktu membaca yang lebih panjang.
      const mulai=performance.now(),baca=baris.clip?Math.min(6500,900+baris.text.length*52):Math.min(9000,1200+baris.text.length*62)
      if(baris.clip&&!document.hidden)await sound.dialogue(tombol,baris,manual)
      if(g!==giliran||signal.aborted)return false
      const lama=performance.now()-mulai
      // Suara mati atau diblokir: beri waktu membaca.
      if(lama<350)await Promise.race([tidur(baca),new Promise(r=>{sudahi=r})])
      if(g!==giliran||signal.aborted)return false
      D?.bicara(null)
      return true
    },
    kata:(k,o)=>L.ucap(()=>ucapan(k),o),
    diam(){giliran++;sudahi();sound.stop();D?.bicara(null)},
    sembunyi(){kata.hidden=true},
    /** Layar penutup bonus: main lagi atau kembali. */
    async usai({judul:j='Hebat!',lagi,teks=''}={}){
      L.tutup.hidden=false
      L.tutup.innerHTML=`<div><h2>${j}</h2>${teks?`<p>${teks}</p>`:''}<button class="btn" data-lagi>${ikon('ulang')} Main lagi</button><a class="btn outline" href="#/halaman">${ikon('kotak')} Ke Halaman</a><a class="bn-lain" href="#/pintu">${ikon('pintu',19)} Pintu lain</a></div>`
      L.tutup.querySelector('[data-lagi]').onclick=()=>{L.tutup.hidden=true;L.tutup.innerHTML='';lagi?.()}
      L.tutup.querySelector('[data-lagi]').focus({preventScroll:true})
    }}
  tombol.addEventListener('click',()=>terakhir&&L.ucap(terakhir,{manual:true}))
  const lidah=q('.bn-lidah')
  if(lidah){
    const tulis=()=>{lidah.textContent=inggrisKah()?'EN':'ID';lidah.setAttribute('aria-label',inggrisKah()?'English. Tap for Indonesian':'Bahasa Indonesia. Ketuk untuk bahasa Inggris')}
    tulis();lidah.onclick=()=>{pilihBahasa(inggrisKah()?'id':'en');tulis();terakhir&&L.ucap(terakhir,{manual:true})}
  }
  return L
}

const polos=()=>{try{return localStorage.getItem('arkana.ja1.faces.v1')==='off'}catch{return false}}
export function openBonus(o){
  const {path,main,sound,toast,hadiah,openLesson}=o,henti=new AbortController(),{signal}=henti
  const bunyi=buatBunyi(sound)
  document.body.dataset.view='bonus'
  let lepas=()=>{},mati=false
  const alat={...o,signal,bunyi,ikon,potret,rangka:x=>rangka(alat,x),
    /** Buat dunia 3D, pasang ukurannya, dan tangani perangkat tanpa WebGL. */
    async dunia(L,opsi){
      const {dunia}=await import('./dunia.mjs')
      if(signal.aborted)return null
      let D
      try{D=dunia(L.kanvas,{polos:polos(),...opsi,hilang(){if(!mati){toast('Gambar 3D terhenti. Dimuat ulang.');ulangi()}}})}
      catch(e){
        console.error(e)
        L.q('.bn-tunggu').innerHTML='Perangkat ini belum bisa menampilkan dunia 3D. <a class="back" href="#/">Kembali</a>'
        L.el.classList.add('tanpa-3d')
        return null
      }
      const mulai=D.mulai
      D.mulai=async()=>{await mulai();if(!signal.aborted)L.pakai(D)}
      const ukur=()=>D.ukur(),lihat=new ResizeObserver(ukur)
      lihat.observe(L.kanvas);ukur()
      signal.addEventListener('abort',()=>{lihat.disconnect();D.buang()},{once:true})
      return D
    }}
  const ulangi=()=>openLesson(location.hash)
  const jalankan=async()=>{
    await muatGaya('/bonus/bonus.css')
    if(signal.aborted)return
    const game=path.match(/^\/bonus\/([a-z]+)$/)?.[1],kisah=path.match(/^\/cerita\/(C\d\d)$/)?.[1]
    if(o.pelajaran){
      const {judul,pulang,mode='bahasa'}=o.pelajaran,{mount}=await (mode==='kisah'?import('../jalur/kisah.mjs'):mode==='karya'?import('../jalur/karya.mjs'):mode==='coba'?import('../jalur/coba.mjs'):import('../jalur/bahasa.mjs'))
      if(!signal.aborted)lepas=await mount(alat,alat.rangka({judul,pulang,labelPulang:'Peta',mode}),o.pelajaran)||lepas
      return
    }
    if(path==='/halaman'){const {halaman}=await import('./halaman.mjs');if(!signal.aborted)lepas=await halaman(alat)||lepas;return}
    if(path==='/pintu')return daftarPintu(alat)
    const id=game||kisah
    if(!pintu.includes(id)){location.replace('#/pintu');return}
    if(!hadiah.terbuka(id))return daftarPintu(alat,id)
    hadiah.catatMain(id)
    if(kisah){const {putarCerita}=await import('./cerita.mjs');if(!signal.aborted)lepas=await putarCerita(alat,kisah)||lepas;return}
    const {mainBonus}=await import('./game/'+game+'.mjs'),info=permainan.find(p=>p.id===game)
    if(signal.aborted)return
    const L=alat.rangka({judul:info.nama,mode:game})
    lepas=await mainBonus(alat,L)||lepas
  }
  jalankan().catch(e=>{
    if(signal.aborted)return
    console.error(e)
    main.innerHTML='<p class="loading">Bagian ini belum bisa dibuka. Coba lagi saat tersambung internet. <a class="back" href="#/">Kembali</a></p>'
  })
  return {destroy(){mati=true;henti.abort();try{lepas()}catch(e){console.error(e)}bunyi.buang();sound.stop()}}
}

/** Halaman semua pintu. Pintu yang terkunci dibuka dengan satu kunci pilihan anak. */
function daftarPintu(alat,pilih){
  const {main,hadiah,sound,bunyi,signal,escapeText,openLesson}=alat
  document.title='Pintu bonus · Arkana Kids'
  const kartu=(id,nm,ket,sampul)=>{
    const buka=hadiah.terbuka(id)
    return `<a class="bn-pintu${buka?' buka':''}" href="${alamatPintu(id)}" data-pintu="${id}" aria-label="${escapeText(nm)}${buka?'':', terkunci'}">
      ${sampul}<strong>${escapeText(nm)}</strong>${ket?`<span>${escapeText(ket)}</span>`:''}<i class="bn-gembok">${ikon(buka?'main':'gembok',20)}</i></a>`
  }
  const lukis=()=>{
    const n=hadiah.kunci
    main.innerHTML=`<section class="bn-daftar">
      <header class="bn-atas diam"><a class="bn-bulat" href="#/halaman" aria-label="Kembali ke Halaman">${ikon('kiri')}</a><h1>Pintu bonus</h1><span class="bn-kunci" aria-label="${n} kunci">${ikon('kunci')} <b>${n}</b></span></header>
      <p class="bn-info">${n?`Kamu punya ${n} kunci. Pilih pintu yang mau dibuka.`:hadiah.siap?'Ada kado menunggu di Halaman. Di dalamnya ada kunci.':'Selesaikan satu kegiatan untuk mendapat kado dan kunci.'} <button class="bn-ulang" data-dengar aria-label="Dengarkan">${ikon('suara',19)}</button></p>
      <h2>Permainan</h2><div class="bn-rak">${permainan.map(p=>kartu(p.id,p.nama,p.ringkas,potret('main-'+p.id))).join('')}</div>
      ${rakCerita.map((r,i)=>`<h2>Cerita: ${r}</h2><div class="bn-rak kisah">${cerita.filter(c=>c.rak===i).map(c=>kartu(c.id,c.nama,'',potret(c.sampul))).join('')}</div>`).join('')}
    </section>`
    main.scrollTop=0
  }
  lukis()
  const dengar=b=>sound.dialogue(b,ucapan(hadiah.kunci?'pintu-pilih':'pintu-kunci'),true)
  main.addEventListener('click',async e=>{
    if(e.target.closest('[data-dengar]'))return dengar(e.target.closest('[data-dengar]'))
    const k=e.target.closest('[data-pintu]')
    if(!k||hadiah.terbuka(k.dataset.pintu))return
    e.preventDefault();e.stopPropagation()
    await tanya(k)
  },{signal,capture:true})
  async function tanya(k){
    const id=k.dataset.pintu,b=main.querySelector('[data-dengar]')
    if(!hadiah.kunci){
      k.classList.remove('goyang');void k.offsetWidth;k.classList.add('goyang');bunyi.main('klik',{kuat:.6})
      sound.dialogue(b,ucapan('pintu-kunci'),true)
      if(hadiah.siap)alat.toast('Buka kadomu di Halaman dulu. Kuncinya ada di dalam.')
      return
    }
    const judul=k.querySelector('strong').textContent
    alat.showDialog('Buka pintu ini?',`<div class="bn-tanya">${k.querySelector('img').outerHTML}<strong>${escapeText(judul)}</strong><p>Satu kunci akan dipakai. Pintunya terbuka selamanya.</p>
      <button class="btn" data-ya>${ikon('kunci')} Buka</button><button class="btn outline" data-batal>Pilih yang lain</button></div>`)
    const p=document.querySelector('#panel')
    p.querySelector('[data-batal]').onclick=()=>alat.hideDialog()
    p.querySelector('[data-ya]').onclick=async()=>{
      alat.hideDialog()
      if(!hadiah.bukaPintu(id))return
      bunyi.main('kunci');setTimeout(()=>bunyi.main('pintu'),650)
      k.classList.add('membuka')
      sound.dialogue(b,ucapan('pintu-buka'),true)
      await new Promise(r=>setTimeout(r,1500))
      if(!signal.aborted)openLesson(alamatPintu(id))
    }
  }
  if(pilih){const k=main.querySelector(`[data-pintu="${pilih}"]`);k?.scrollIntoView({block:'center'});k?.focus({preventScroll:true})}
}
export {infoMainan}
