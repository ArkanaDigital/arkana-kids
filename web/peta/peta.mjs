// Peta Kila: semua kegiatan satu kelas dilihat dari helikopter, atau sebagai daftar. Gambarnya dipotret dari model 3D
// (npm run potret:peta), jadi layar ini cukup DOM dan CSS. Keadaannya dihitung di rekap.mjs.
import {rekap,saran,bukaCatatanPeta,keadaan,namaKeadaan} from './rekap.mjs'
import {letak,ukuranPeta} from './letak.mjs'
import {klipPeta} from './ucap.mjs'
import {muatGaya} from '../petualangan/lingkungan.mjs'
import {potret} from '../petualangan/potret.mjs'
import {facesVisible} from '../wajah.mjs'

const {min,max}=Math
const bohlam='M8 1.2a4.7 4.7 0 0 0-2.9 8.4c.6.5.9 1 .9 1.7h4c0-.7.3-1.2.9-1.7A4.7 4.7 0 0 0 8 1.2Z',kaki='<path d="M6 12.4h4M6.7 14.4h2.6" fill="none" stroke="#6b4a1e" stroke-width="1.5" stroke-linecap="round"/>'
// Bentuknya berbeda untuk tiap keadaan, jadi terbaca tanpa warna.
const lampu={
  selesai:`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${bohlam}" fill="#ffcf3f" stroke="#a9670a" stroke-width="1.1"/><path d="M6.2 4.6A2.6 2.6 0 0 1 8 3.4" fill="none" stroke="#fffbe0" stroke-width="1.2" stroke-linecap="round"/>${kaki}</svg>`,
  sedang:`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${bohlam}" fill="#fffdf4" stroke="#a9670a" stroke-width="1.1"/><path d="M3.5 6.3h9A4.7 4.7 0 0 1 10.9 9.6c-.6.5-.9 1-.9 1.7H6c0-.7-.3-1.2-.9-1.7A4.7 4.7 0 0 1 3.5 6.3Z" fill="#ffcf3f"/>${kaki}</svg>`,
  belum:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.4 12.6a3 3 0 0 1-.3-6 4.1 4.1 0 0 1 7.8-.6 3.3 3.3 0 0 1-.4 6.6Z" fill="#fff" stroke="#6c8ca3" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  terkunci:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5.2a3 3 0 0 1 6 0V7" fill="none" stroke="#54677b" stroke-width="1.6"/><rect x="3.2" y="6.9" width="9.6" height="7.2" rx="1.8" fill="#8497aa" stroke="#54677b" stroke-width="1.1"/><path d="M8 9.6v1.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
}
const gumpal=[[30,46,20],[52,34,24],[76,40,21],[92,50,15],[14,54,13],[58,54,22]]
const awan=n=>`<svg class="pk-awan" data-n="${n}" viewBox="0 0 108 76" aria-hidden="true"><g fill="#c9deec">${gumpal.map(([x,y,r])=>`<circle cx="${x}" cy="${y+5}" r="${r}"/>`).join('')}</g><g fill="#fff">${gumpal.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r-1}"/>`).join('')}</g></svg>`
const helikopter=polos=>`<svg viewBox="0 0 132 92" aria-hidden="true">
  <path d="M74 44 120 32l3 8-44 20Z" fill="#e2553d"/><path d="M114 20h9l2 22h-7Z" fill="#c8432d"/><g class="pk-ekor"><path d="M121 19v24" stroke="#33485c" stroke-width="3.4" stroke-linecap="round"/><circle cx="121" cy="31" r="3" fill="#f3b83a"/></g>
  <path d="M30 80h50M40 68v12M68 68v12" stroke="#33485c" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M52 22c22 0 36 11 36 26S74 72 52 72 14 64 14 50s16-28 38-28Z" fill="#ef6a4c"/><path d="M15 54c4 12 18 18 37 18 20 0 33-8 36-20-10 6-22 8-36 8s-28-1-37-6Z" fill="#d94f36"/>
  <path d="M20 48c0-12 13-20 30-20v26H26c-4 0-6-2-6-6Z" fill="#bfeaf7" stroke="#fff3da" stroke-width="3"/><g transform="translate(23 26) scale(1.16)">${potret('kila',polos).replace(/<\/?svg[^>]*>/g,'')}</g>
  <rect x="58" y="32" width="19" height="17" rx="6" fill="#bfeaf7" stroke="#fff3da" stroke-width="3"/><path d="M52 22v-9" stroke="#33485c" stroke-width="4"/>
  <g class="pk-baling"><rect x="2" y="7" width="100" height="6" rx="3" fill="#33485c"/></g><circle cx="52" cy="10" r="5" fill="#f3b83a"/></svg>`

let pulangKe={}
export function openPeta(o){
  const {g,semua,main,page,icon,sound,openLesson,escapeText,paginate,pager,storage,book}=o
  const henti=new AbortController(),{signal}=henti,diam=matchMedia('(prefers-reduced-motion:reduce)').matches,catatan=bukaCatatanPeta(storage)
  const ambil=k=>rekap(o,k),pulau=ambil(g),semuaIsi=pulau.flatMap(p=>p.isi.map(k=>({...k,pulau:p})))
  const jeda=ms=>new Promise(r=>{const t=setTimeout(r,diam?0:ms);signal.addEventListener('abort',()=>clearTimeout(t),{once:true})})
  let lepas=()=>{},heli={},lembar=null
  // Kunjungan pertama tidak mengumumkan apa pun, termasuk lampu di kelas lain.
  const nyala=p=>p.flatMap(x=>x.isi).filter(k=>k.status==='selesai').map(k=>k.id)
  if(!catatan.kali)catatan.baru(book.levels.flatMap(l=>nyala(ambil(l.grade))))
  const baru=semua?[]:catatan.baru(nyala(pulau)),sapa=!catatan.kali
  const kelas=semua?null:g,mode=semua?'daftar':catatan.mode
  const nama=l=>l.grade?String(l.grade):'TK B',q=s=>main.querySelector(s)

  page('Peta',`<section class="pk" data-mode="${mode}">
    <h1 class="pk-judul">Peta Kila</h1>
    <div class="pk-atas">
      <nav class="pk-kelas" aria-label="Pilih kelas">${book.levels.map(l=>`<a href="#/peta/${l.grade}" aria-label="${l.name}" ${l.grade===kelas?'aria-current="page"':''}>${nama(l)}</a>`).join('')}</nav>
      <div class="pk-mode" role="group" aria-label="Cara melihat">
        <a href="#/peta/${g}" data-ke="peta" ${mode==='peta'?'aria-current="page"':''}>${icon('map',20)} Peta</a>
        <a href="#/peta/${g}" data-ke="daftar" ${mode==='daftar'&&!semua?'aria-current="page"':''}>${icon('list',20)} Daftar</a>
        <a href="#/peta/semua" ${semua?'aria-current="page"':''}>Semua<span> kelas</span></a>
      </div>
    </div>
    <div class="pk-isi"></div>
  </section>`)
  const isi=q('.pk-isi')
  const kabar=(k,manual)=>{const b=q('.pk-ulang');if(b){b.dataset.klip=k;return sound.dialogue(b,klipPeta(k),manual)}}
  const gambar=x=>x.seni?`<span class="art art${x.seni}"></span>`:x.src?`<img src="${x.src}" alt="" loading="lazy" decoding="async">`:
    `<span class="pk-potong" style="background-image:url('/assets/peta-${x.lembar}.webp');background-size:${x.kolom*100}% ${x.baris*100}%;background-position:${100*x.x/(x.kolom-1)}% ${100*x.y/(x.baris-1)}%"></span>`
  const kartu=(k,{ajak,asal}={})=>`<a class="pk-kartu" href="${k.ke||'#/peta/'+g}" data-id="${k.id}" data-status="${k.status}" ${ajak?'data-ajak':''} aria-label="${escapeText(`${k.nama}. ${k.label}. ${namaKeadaan[k.status]}. ${k.alasan||k.rincian} ${k.tombol}`)}">
    <span class="pk-foto">${gambar(k.gambar)}<i>${lampu[k.status]}</i></span>
    <span class="pk-teks"><small>${escapeText(asal?asal+' · '+k.label:k.label)}</small><strong>${escapeText(k.nama)}</strong><em>${k.status==='terkunci'?'Terkunci':k.rincian||namaKeadaan[k.status]}</em></span></a>`
  const barisLampu=p=>p.isi.length>12?`<span class="pk-angka">${keadaan.filter(k=>p.hitung[k]).map(k=>`<span>${lampu[k]}${p.hitung[k]}</span>`).join('')}</span>`:
    `<span class="pk-lampu">${p.isi.map(k=>`<i data-id="${k.id}" data-status="${k.status}">${lampu[k.status]}</i>`).join('')}</span>`
  const ucapan=p=>`${p.nama}. ${keadaan.filter(k=>p.hitung[k]).map(k=>p.hitung[k]+' '+namaKeadaan[k].toLowerCase()).join(', ')}.`

  /** Satu kalimat kenapa terkunci, dan tombol ke hal yang membukanya. */
  function jelaskan(k,wadah){
    wadah.querySelector('.pk-alasan')?.remove()
    const b=document.createElement('div')
    b.className='pk-alasan';b.setAttribute('role','status')
    b.innerHTML=`${lampu.terkunci}<p><strong>${escapeText(k.nama)}</strong> ${escapeText(k.alasan)}</p><button class="listen pk-suara" aria-label="Dengarkan">${icon('sound',20)}</button>
      <a class="btn" href="${k.ke||'#/peta/'+g}">${escapeText(k.tombol)} ${icon('arrow',17)}</a><button class="pk-tutup" aria-label="Tutup">${icon('close',18)}</button>`
    wadah.append(b)
    const dengar=b.querySelector('.pk-suara')
    dengar.onclick=()=>sound.dialogue(dengar,klipPeta('gembok'),true)
    b.querySelector('.pk-tutup').onclick=()=>{sound.stop();b.remove()}
    if(!k.ke)b.querySelector('a').onclick=e=>{e.preventDefault();e.stopPropagation();const s=saran(pulau.slice(0,6),catatan.kali);if(s)openLesson(s.kegiatan.ke)}
    sound.dialogue(dengar,klipPeta('gembok'))
    b.querySelector('a').focus({preventScroll:true})
  }
  const ketukKartu=wadah=>e=>{
    const a=e.target.closest('.pk-kartu[data-status=terkunci]')
    if(!a||e.metaKey||e.ctrlKey)return
    e.preventDefault();e.stopPropagation()
    sound.play('tap');jelaskan(semuaIsi.find(k=>k.id===a.dataset.id),wadah)
  }

  // --- Peta -----------------------------------------------------------------------------------------------
  function peta(){
    const s=saran(pulau,catatan.kali),penuh=pulau.filter(p=>p.hitung.selesai===p.isi.length)
    const kata=!s?'Semua lampu di kelas ini sudah menyala. Alhamdulillah!':sapa?'Dari sini semua permainan kelihatan. Ketuk satu pulau!':
      `${s.kegiatan.status==='sedang'?'Lanjutkan':'Ayo coba'} <b>${escapeText(s.kegiatan.nama)}</b> di ${escapeText(s.pulau.nama)}.`
    isi.innerHTML=`<div class="pk-laut"><img class="pk-gambar" alt="" draggable="false">
      ${pulau.map(p=>{
        const datang=p.hitung.selesai+p.hitung.sedang>0
        return `<button class="pk-pulau" data-pulau="${p.id}" ${s?.pulau===p?'data-ajak':''} ${penuh.includes(p)?'data-penuh':''} aria-label="${escapeText(ucapan(p))}">
          ${penuh.includes(p)?'':awan(datang?1:3)}<span class="pk-papan"><b>${escapeText(p.nama)}</b>${barisLampu(p)}</span></button>`}).join('')}
      <div class="pk-heli" aria-hidden="true">${helikopter(!facesVisible())}</div>
      <div class="pk-kata"><button class="pk-ulang listen" aria-label="Dengarkan Kila">${icon('sound',21)}</button><p>${kata}</p>${s?`<a class="btn" href="${s.kegiatan.ke}">${s.kegiatan.tombol} ${icon('arrow',18)}</a>`:''}</div></div>`
    const laut=q('.pk-laut'),foto=q('.pk-gambar'),H=q('.pk-heli'),tombol=Object.fromEntries([...laut.querySelectorAll('.pk-pulau')].map(b=>[b.dataset.pulau,b]))
    let bentuk='',diPulau=null
    /** Skala terbesar yang masih memuat ketujuh pulau. Lautnya dipotret lebih luas supaya menutup sisa layar. */
    function susun(){
      const L=laut.clientWidth,T=laut.clientHeight
      if(!L||!T)return
      // Di ponsel rebah ajakan Kila pindah ke samping, jadi pulau mendapat seluruh tinggi layar.
      const kata=q('.pk-kata'),samping=kata.offsetTop<T/2,lebar=samping?kata.offsetLeft:L,ruang=samping?T:kata.offsetTop-4
      const b=lebar/ruang>1.2?'rebah':'tegak',r=letak[b],[gl,gt]=ukuranPeta[b]
      if(b!==bentuk){bentuk=b;foto.src=b==='rebah'?'/assets/peta.webp':'/assets/peta-tegak.webp'}
      const k=Object.values(r),x0=min(...k.map(a=>a[0]))/100*gl,x1=max(...k.map(a=>a[0]+a[2]))/100*gl,y0=min(...k.map(a=>a[1]))/100*gt,y1=max(...k.map(a=>a[1]+a[3]))/100*gt
      const s=min((lebar-12)/(x1-x0),(ruang-22)/(y1-y0),1.15),gx=lebar/2-s*(x0+x1)/2,gy=ruang/2-3-s*(y0+y1)/2
      Object.assign(foto.style,{width:gl*s+'px',height:gt*s+'px',left:gx+'px',top:gy+'px'})
      laut.style.setProperty('--h',Math.round(max(58,min(118,gl*s*r.math[2]/100*.62)))+'px')
      for(const [id,[x,y,l,t]] of Object.entries(r))Object.assign(tombol[id].style,{left:gx+x/100*gl*s+'px',top:gy+y/100*gt*s+'px',width:l/100*gl*s+'px',height:t/100*gt*s+'px'})
      if(diPulau)terbang(diPulau,true)
    }
    /** Helikopter melayang di atas pulau. Mendarat berarti turun sedikit dan mengecil. */
    function terbang(id,langsung,mendarat){
      diPulau=id
      const b=tombol[id],x=b.offsetLeft+b.offsetWidth*.5,y=b.offsetTop+b.offsetHeight*(mendarat?.55:bentuk==='tegak'?.42:.1),lebar=H.offsetWidth
      const px=max(2,min(laut.clientWidth-lebar-2,x-lebar/2)),py=max(0,y-H.offsetHeight*.5)
      H.classList.toggle('langsung',!!langsung||diam)
      H.classList.toggle('balik',px>(heli.x??-200))
      H.classList.toggle('darat',!!mendarat)
      H.style.translate=px+'px '+py+'px'
      heli={x:px,y:py}
    }
    async function masuk(){
      // Lampu yang baru: awannya pergi dulu, lalu lampunya menyala satu per satu.
      const tempat=pulau.filter(p=>p.isi.some(k=>baru.includes(k.id)))
      for(const p of tempat){
        tombol[p.id].dataset.baru=''
        for(const i of tombol[p.id].querySelectorAll('.pk-lampu i'))if(baru.includes(i.dataset.id))i.classList.add('padam')
      }
      await jeda(350)
      for(const p of tempat.slice(0,3)){
        if(signal.aborted||lembar)return
        terbang(p.id);await jeda(1000)
        if(signal.aborted||lembar)return
        tombol[p.id].classList.add('tiup')
        if(p===tempat[0])kabar('baru')
        for(const i of tombol[p.id].querySelectorAll('.padam')){i.classList.replace('padam','menyala');sound.play('place');await jeda(260)}
        await jeda(1300)
      }
      for(const i of laut.querySelectorAll('.padam'))i.classList.replace('padam','menyala')
      if(signal.aborted||lembar)return
      terbang(s?.pulau.id||'halaman')
      if(tempat.length)await tunggu()
      if(signal.aborted||lembar)return
      if(sapa){await kabar('sapa');return}
      kabar(!s?'penuh':s.kegiatan.status==='sedang'?'lanjut':s.pulau.hitung.selesai+s.pulau.hitung.sedang?'berikut':'ayo')
    }
    const tunggu=async()=>{for(let i=0;i<40&&sound.speaking&&!signal.aborted;i++)await jeda(150)}
    q('.pk-ulang').onclick=e=>kabar(e.currentTarget.dataset.klip||(sapa?'sapa':'ayo'),true)
    laut.onclick=async e=>{
      const b=e.target.closest('.pk-pulau')
      if(!b)return
      const p=pulau.find(x=>x.id===b.dataset.pulau)
      sound.stop();sound.play('tap');terbang(p.id,false,true)
      lembar=p.id
      await jeda(520)
      if(!signal.aborted)bukaLembar(p,s?.pulau===p?s.kegiatan.id:null,b)
    }
    const lihat=new ResizeObserver(susun)
    lihat.observe(laut);lihat.observe(q('.pk-kata'))
    foto.onerror=()=>{laut.classList.add('tanpa-gambar')}
    susun();terbang('math',true)
    H.style.translate=`-160px ${heli.y}px`;heli.x=-160
    H.offsetWidth
    masuk()
    return ()=>lihat.disconnect()
  }

  /** Kartu semua kegiatan di satu pulau. */
  function bukaLembar(p,ajak,asal){
    const l=document.createElement('div')
    l.className='pk-tirai'
    l.innerHTML=`<section class="pk-lembar" role="dialog" aria-modal="true" aria-label="${escapeText(p.nama)}">
      <header><button class="pk-ulang listen" aria-label="Dengarkan Kila">${icon('sound',22)}</button><h2>${escapeText(p.nama)}</h2>
        <span class="pk-angka">${keadaan.filter(k=>p.hitung[k]).map(k=>`<span title="${namaKeadaan[k]}">${lampu[k]}${p.hitung[k]}</span>`).join('')}</span><button class="pk-tutup" aria-label="Kembali ke peta">${icon('close',24)}</button></header>
      <div class="tiles pk-kisi" data-n="${p.isi.length>6?'banyak':p.isi.length>3?'sedang':p.isi.length}">${p.isi.map(k=>kartu(k,{ajak:k.id===ajak})).join('')}</div>
      <footer>${pager()}<nav class="pk-tautan" aria-label="Tautan ${escapeText(p.nama)}">${p.tautan.map(([n,ke])=>`<a href="${ke}">${escapeText(n)}</a>`).join('')}</nav></footer></section>`
    q('.pk').append(l)
    for(const x of [q('.pk-atas'),isi])x.inert=true
    const urut=p.isi.findIndex(k=>k.id===ajak),bagi=paginate(l.querySelector('.pk-kisi'),l.querySelector('.pager'),()=>{sound.stop();sound.play('tap')},max(0,urut))
    const tutup=()=>{
      sound.stop();bagi();l.remove();lembar=null
      for(const x of [q('.pk-atas'),isi])if(x)x.inert=false
      asal?.focus({preventScroll:true});q('.pk-heli')?.classList.remove('darat')
    }
    l.onclick=e=>{if(e.target===l||e.target.closest('header .pk-tutup')){sound.play('tap');tutup()}else ketukKartu(l.querySelector('.pk-lembar'))(e)}
    l.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();tutup()}}
    l.addEventListener('error',e=>e.target.closest?.('.pk-foto')?.classList.add('kosong'),true)
    const b=l.querySelector('.pk-ulang'),ucap=p.hitung.selesai===p.isi.length?'penuh':p.id
    b.onclick=()=>sound.dialogue(b,klipPeta(p.id),true)
    l.querySelector('header .pk-tutup').focus({preventScroll:true})
    sound.dialogue(b,klipPeta(ucap))
  }

  // --- Daftar ---------------------------------------------------------------------------------------------
  function daftar(){
    let pilih=pulangKe.g===g&&pulangKe.pilih||'semua',bagi=()=>{}
    const cacah=k=>k==='semua'?semuaIsi.length:semuaIsi.filter(x=>x.status===k).length
    isi.innerHTML=`<div class="pk-daftar">
      <div class="pk-saring" role="group" aria-label="Saring keadaan">${['semua',...keadaan.filter(k=>k!=='semua')].map(k=>`<button data-saring="${k}">${lampu[k]||''}<span>${namaKeadaan[k]||'Semua'}</span><b>${cacah(k)}</b></button>`).join('')}</div>
      <div class="tiles pk-kisi pk-larik"></div>${pager()}<button class="pk-ulang listen" aria-label="Dengarkan Kila" hidden></button></div>`
    const kisi=q('.pk-kisi')
    function lukis(k,awal){
      pilih=k;bagi()
      for(const b of isi.querySelectorAll('[data-saring]'))b.setAttribute('aria-pressed',b.dataset.saring===k)
      const x=semuaIsi.filter(x=>k==='semua'||x.status===k)
      kisi.innerHTML=x.map(k=>kartu(k,{asal:k.pulau.nama})).join('')||`<p class="pk-kosong">${lampu[k]} Tidak ada yang ${namaKeadaan[k].toLowerCase()} di kelas ini.</p>`
      q('.pager').hidden=!x.length
      bagi=x.length?paginate(kisi,q('.pager'),n=>{sound.stop();sound.play('tap');pulangKe={g,pilih,n}},awal||0):()=>{}
      pulangKe={g,pilih,n:awal||0}
      if(!x.length)kabar('kosong')
    }
    isi.querySelector('.pk-saring').onclick=e=>{const b=e.target.closest('[data-saring]');if(b){sound.stop();sound.play('tap');isi.querySelector('.pk-alasan')?.remove();lukis(b.dataset.saring)}}
    kisi.onclick=ketukKartu(q('.pk-daftar'))
    isi.addEventListener('error',e=>e.target.closest?.('.pk-foto')?.classList.add('kosong'),true)
    lukis(pilih,pulangKe.g===g?pulangKe.n:0)
    if(!pulangKe.pernah){pulangKe.pernah=true;kabar('daftar')}
    return ()=>bagi()
  }

  /** Ringkasan untuk orang tua: satu baris per kelas, tanpa persen dan tanpa peringkat. */
  function semuaKelas(){
    const baris=book.levels.map(l=>{
      const p=ambil(l.grade).slice(0,6),x=p.flatMap(y=>y.isi),hitung=keadaan.map(k=>[k,x.filter(y=>y.status===k).length]),lembar=l.chapters.flatMap(c=>c.worksheets),n=lembar.filter(id=>o.sheets[id]?.done).length
      return `<a class="pk-baris" href="#/peta/${l.grade}" aria-label="${escapeText(l.name)}. ${hitung.map(([k,n])=>n+' '+namaKeadaan[k].toLowerCase()).join(', ')}. ${n} dari ${lembar.length} lembar."><strong>${escapeText(l.name.replace(' SD',''))}</strong>
        <span class="pk-angka">${hitung.map(([k,n])=>`<span ${n?'':'data-nol'}>${lampu[k]}${n}</span>`).join('')}</span><small>${n}/${lembar.length} lembar</small>${icon('right',18)}</a>`
    })
    const h=pulau.at(-1)
    baris.push(`<a class="pk-baris" href="#/halaman"><strong>Halaman</strong><span class="pk-angka">${keadaan.map(k=>`<span ${h.hitung[k]?'':'data-nol'}>${lampu[k]}${h.hitung[k]}</span>`).join('')}</span><small>${escapeText(h.tautan[0][0])}</small>${icon('right',18)}</a>`)
    isi.innerHTML=`<div class="pk-daftar"><p class="pk-arti">${keadaan.map(k=>`<span>${lampu[k]} ${namaKeadaan[k]}</span>`).join('')}</p>
      <div class="tiles pk-kelasan">${baris.join('')}</div>${pager()}
      <nav class="pk-tautan" aria-label="Jurnal"><a href="#/jurnal">Jurnal Matematika</a><a href="#/jurnal/ipa">Jurnal IPA</a><a href="#/jurnal/tauhid">Jurnal Tauhid</a><a href="#/jurnal/bahasa">Jurnal Bahasa</a></nav></div>`
    return paginate(q('.pk-kelasan'),q('.pager'),()=>sound.play('tap'))
  }

  q('.pk-mode').onclick=e=>{
    const a=e.target.closest('[data-ke]')
    if(!a)return
    catatan.aturMode(a.dataset.ke)
    // Alamat kedua mode sama, jadi layar dilukis ulang di tempat.
    e.preventDefault();e.stopPropagation()
    sound.prepare();openLesson('#/peta/'+g)
  }
  if(!semua)catatan.datang()
  muatGaya('/peta/peta.css').then(()=>{if(!signal.aborted)lepas=(semua?semuaKelas:mode==='peta'?peta:daftar)()})
  return {destroy(){henti.abort();lepas();sound.stop()}}
}
