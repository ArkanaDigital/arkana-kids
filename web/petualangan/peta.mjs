// Layar pertama Arena 3D: planet petualangan dan pulau Main bebas. Semua tulisan, tautan dan tombolnya DOM biasa
// yang langsung bisa dipakai. Dunia 3D menyusul di belakangnya, dan gambar datar menggantikannya bila tidak ada.
import {musim,idEpisode,letakEpisode} from './naskah.mjs'
import {muatGaya,modeUji,ingatLuring} from './lingkungan.mjs'
import {aman,ikon} from './hud.mjs'
import {potret} from './potret.mjs'
import * as T from './peta/tata.mjs'
import {gambarPlanet,lambang} from './peta/gambar.mjs'

if(globalThis.document)await muatGaya(new URL('./peta.css',import.meta.url).href)

const ikonKeadaan={
  terkunci:'<path d="M7.5 11V8.500a4.500 4.500 0 0 1 9 0V11" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5" y="10.500" width="14" height="10" rx="2.600" fill="currentColor"/>',
  siap:'<path d="M8 5.200c0-1.100 1.200-1.700 2.100-1.100l9 6.700c.8.600.8 1.800 0 2.400l-9 6.700C9.200 20.500 8 19.900 8 18.800Z" fill="currentColor"/>',
  berjalan:'<path d="M2.500 14.500h19l-3.600 6H6.100Z" fill="currentColor"/><path d="M12.800 2.800v9.700h6.700ZM10.800 5v7.500H4.900Z" fill="currentColor"/>',
  tamat:'<path d="m5 12.800 4.700 4.700L19.300 7" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>'
}
const tanda=(k,s=16)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ikonKeadaan[k]}</svg>`
const namaKeadaan={terkunci:'Terkunci',siap:'Siap dimainkan',berjalan:'Sedang berjalan',tamat:'Tamat'}
const gambarMode={
  petualangan:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="8.500" fill="#4fb4d8"/><path d="M8.500 13.500c4-1.500 5 1.500 8 .5s4-3 6.500-1.500M10 21c3-1.800 6 1 9.500-1" stroke="#e8fbff" stroke-width="1.800" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="16" rx="14.500" ry="5" fill="none" stroke="#ffca54" stroke-width="2.200" transform="rotate(-22 16 16)" stroke-dasharray="38 9"/></svg>',
  bebas:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 18c3-3 21-3 24 0-2 6-7 8-12 11-5-3-10-5-12-11Z" fill="#a2745a"/><path d="M4 18c2-4 22-4 24 0-3 2.600-21 2.600-24 0Z" fill="#7fb256"/><path d="M15 6v10M15 6l8 2.800-8 3.200" stroke="#d9573c" stroke-width="2.200" fill="#ffca54" stroke-linejoin="round" stroke-linecap="round"/><circle cx="9.500" cy="14" r="3" fill="#3f8a50"/></svg>'
}
const buku='<svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"><path d="M12 6.500C9.500 4.700 6.500 4.300 3 5v13.200c3.500-.7 6.500-.3 9 1.500 2.500-1.800 5.500-2.200 9-1.500V5c-3.500-.7-6.500-.3-9 1.500Zm0 0v13"/></svg>'

/** Kalimat pembuka Kila di tiap planet. Pendek, supaya anak TK pun bisa menyimaknya sampai habis. */
export const sapaan=['Subhanallah, indah sekali laut kita dari sini.','Subhanallah, cincin es ini beredar dengan teratur.',
  'Subhanallah, planet ini hijau sekali.','Subhanallah, satu cahaya bisa menjadi banyak warna.','Subhanallah, awan di bawah, bintang di atas.',
  'Subhanallah, setiap tetes hujan turun di tempatnya.','Subhanallah, semua beredar di jalurnya.']

/** Apa yang dikatakan Kila tentang titik berikutnya. `tuju` nomor bab yang ditunjuk, atau 0 bila semua tamat. */
export function ajakan(titik){
  const t=titik.find(t=>t.status==='berjalan')||titik.find(t=>t.status!=='tamat')
  if(!t)return {tuju:0,kata:'Alhamdulillah, enam cahaya sudah menyala.'}
  return {tuju:t.bab,kata:t.status==='berjalan'?`Perjalananmu di titik ${t.bab} masih menunggu.`:t.status==='siap'?`Titik ${t.bab} sudah siap.`:`Titik ${t.bab} masih terkunci. Ayo lihat caranya.`}
}

// Rekaman Kila sama untuk satu jenjang, sedangkan ajakan mengikuti progres anak.
export function ucapanPeta(g,titik){
  const {tuju,kata}=ajakan(titik)
  return {tuju,ucapan:[sapaan[g],kata]}
}

/** Mode saat peta dibuka: dari permainan kembali ke Main bebas, dari cerita kembali ke planetnya. */
export function modeAwal(asal,ingat){
  if(asal?.querySelector('#arcade,#island,#neraca'))return 'bebas'
  if(asal?.querySelector('#petualangan'))return 'petualangan'
  return ingat==='bebas'?'bebas':'petualangan'
}

// Tanpa kartu grafis, satu planet butuh belasan detik dan halaman ikut tertahan. Di sana gambar datar lebih ramah.
let kartuGrafis=null
function adaKartuGrafis(){
  if(kartuGrafis!==null)return kartuGrafis
  try{
    const gl=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}),x=gl?.getExtension('WEBGL_debug_renderer_info')
    kartuGrafis=!!gl&&!/swiftshader|llvmpipe|softpipe|basic render/i.test(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }catch{kartuGrafis=false}
  return kartuGrafis
}
const muat3D=uji=>!navigator.connection?.saveData&&!!globalThis.WebGL2RenderingContext&&(!!uji||adaKartuGrafis())
// Orang tua bisa mematikan wajah semua benda di menu. Pilihannya dipakai bersama oleh seluruh aplikasi.
const polos=()=>{try{return localStorage.getItem('arkana.ja1.faces.v1')==='off'}catch{return false}}
const diamKah=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
// Panggung diserahkan ke halaman berikutnya bila anak hanya berganti jenjang, supaya mesinnya tidak dimuat ulang.
let titipan=null
const buangTitipan=()=>{if(titipan){clearTimeout(titipan.jam);titipan.S.bongkar();titipan.kanvas.remove();titipan=null}}

/**
 * Pasang peta di halaman. `tujuan`: sembilan game lama [{game,nama,ringkas,ke,bintang:[…5],aksi}],
 * `bintang` jumlah semuanya, `pilihan` isi pemilih jenjang, `alamat(g)` alamat peta jenjang lain.
 */
export function bukaPeta(g,api,{tujuan,bintang,pilihan,alamat}){
  const {simpanan,akses,page,icon,pager,sound,listen}=api,info=musim[g],uji=modeUji(),diam=diamKah()
  const asal=document.querySelector('#utama'),lama=asal.querySelector('#arcade,#island,#neraca')
  const game=lama?.id==='island'?'pulau':lama?.id==='neraca'?'timbang':lama?.dataset.game
  const kembali=tujuan.findIndex(t=>t.game===game)
  let mode=modeAwal(asal,simpanan.pilihan('petaMode','petualangan'))
  let halaman=kembali>=0?Math.floor(kembali/3):Math.min(2,Math.max(0,simpanan.pilihan('petaHalaman',0)|0))
  // planet3D: planet jenjang ini sudah tampil di kanvas. Sebelum itu tombolnya memakai letak dari gambar datar.
  let titik=[],pilih=0,mati=false,S=null,kanvas=null,planet3D=false,tampak=false,L=0,TT=0,kam=null,rebah=false
  const lepas=[],dengar=(e,n,f,o)=>{e.addEventListener(n,f,o);lepas.push(()=>e.removeEventListener(n,f,o))}
  const bacaTitik=()=>{titik=[1,2,3,4,5,6].map(bab=>({bab,...akses(g,bab)}))}
  bacaTitik()
  const cahaya=()=>titik.filter(t=>t.status==='tamat').length

  document.body.dataset.peta=''
  page('Arena 3D',`<section class="lobby peta" aria-label="Arena 3D">
    <div class="peta-langit" data-g="${g}"></div>
    <div class="peta-atas lobby-head">
      <a class="back" href="#/" aria-label="Peta belajar">${icon('back',24)}</a>
      <div class="peta-judul"><h1>Arena <em>3D</em></h1><p></p></div>
      <button type="button" class="peta-jurnal" aria-label="Jurnal tanda dan halaman pendamping" aria-haspopup="dialog">${buku}<i hidden></i></button>
      <label class="arc-grade"><select aria-label="Pilih jenjang">${pilihan}</select>${icon('right',16)}</label>
    </div>
    <ol class="peta-titik" aria-label="Enam perjalanan di ${aman(info.judul)}">${titik.map(t=>`<li><button type="button" class="titik" data-bab="${t.bab}" aria-controls="peta-panel" aria-expanded="false"><b>${t.bab}</b><i></i><span class="nama" aria-hidden="true">${T.tempat[g][t.bab-1].nama}</span></button></li>`).join('')}</ol>
    <div class="worlds">${tujuan.map((x,i)=>{
      const n=x.bintang.filter(Boolean).length
      return `<a class="world" data-game="${x.game}" href="${x.ke}"><span class="pulau"><span class="cover-art" style="--col:${i%3};--row:${Math.floor(i/3)}" aria-hidden="true"></span></span>
        <div class="world-info"><h2>${x.nama}</h2><span>${x.ringkas}</span>
          <div class="world-stars" role="img" aria-label="${n} dari 5 bintang">${x.bintang.map(y=>`<span class="${y?'earned':''}">${icon('star',19)}</span>`).join('')}</div>
          <b>${x.aksi}</b></div></a>`
    }).join('')}</div>
    <div class="peta-panel" id="peta-panel" aria-live="polite"></div>
    ${pager()}
    <div class="peta-mode" role="group" aria-label="Pilih cara bermain">
      <button type="button" data-mode="petualangan">${gambarMode.petualangan}<span><b>Petualangan</b><small class="peta-cahaya"></small></span></button>
      <button type="button" data-mode="bebas">${gambarMode.bebas}<span><b>Main bebas</b><small class="star-total">${icon('star',15)} ${bintang}/45</small></span></button>
    </div>
  </section>`)
  const $=q=>document.querySelector('.peta '+q),akar=document.querySelector('.peta'),langit=$('.peta-langit'),panel=$('.peta-panel'),titikan=[...akar.querySelectorAll('.titik')],dunia=[...akar.querySelectorAll('.world')]
  const maju=$('.turn-next'),mundur=$('.turn-prev'),nomor=$('.pager>span')
  akar.querySelector('.pager').setAttribute('aria-label','Halaman pulau')

  // --- Isi yang mengikuti keadaan -----------------------------------------------------------------------
  function tulisTitik(){
    for(const [i,b] of titikan.entries()){
      const t=titik[i],e=info.episode[i]
      b.dataset.keadaan=t.status
      b.querySelector('i').innerHTML=tanda(t.status)
      b.setAttribute('aria-label',`Titik ${t.bab}, ${T.tempat[g][i].nama}. ${e.judul}. ${namaKeadaan[t.status]}.`)
      b.setAttribute('aria-expanded',String(pilih===t.bab))
    }
    $('.peta-cahaya').textContent=`${cahaya()} dari 6 cahaya`
  }
  function tulisPanel(){
    if(mode==='bebas'){panel.hidden=true;panel.innerHTML='';return}
    panel.hidden=false
    if(!pilih){
      const {tuju,ucapan}=ucapanPeta(g,titik)
      panel.dataset.isi='kila'
      panel.innerHTML=`<span class="peta-potret" aria-hidden="true">${potret('kila',polos())}</span><p class="peta-kata"><b>Kila</b> ${aman(ucapan.join(' '))}</p>
        <div class="peta-aksi">${listen(ucapan.join('\n'),'Dengarkan Kila')}${tuju?`<button type="button" class="peta-tuju">Ke titik ${tuju} ${ikon('lanjut',20)}</button>`:''}</div>`
      return
    }
    const t=titik[pilih-1],e=info.episode[pilih-1],q=T.tempat[g][pilih-1]
    panel.dataset.isi='kartu';panel.dataset.keadaan=t.status
    panel.innerHTML=`<span class="peta-lambang" aria-hidden="true">${lambang(g,pilih-1)}</span>
      <div class="peta-tentang"><p class="peta-bab">Bab ${pilih} · ${q.nama}</p><h2>${aman(e.judul)}</h2></div>
      <p class="peta-tujuan">${aman(e.tujuan)}</p>
      <p class="peta-alasan">${tanda(t.status,18)}<span>${aman(t.alasan)}</span></p>
      <div class="peta-aksi">${listen(`Bab ${pilih}. ${e.judul}. ${e.tujuan} ${t.alasan}`,'Dengarkan')}<a class="peta-utama" href="${t.ke}">${aman(t.tombol)} ${t.boleh?ikon('lanjut',20):''}</a></div>
      <button type="button" class="peta-tutup" aria-label="Tutup kartu">${ikon('keluar',20)}</button>`
  }
  function tulisHalaman(){
    for(const [i,a] of dunia.entries())a.hidden=Math.floor(i/3)!==halaman
    nomor.textContent=`${halaman+1} / 3`
    mundur.disabled=!halaman;maju.disabled=halaman===2
  }
  function tulisMode(){
    akar.dataset.mode=mode
    $('.peta-judul p').textContent=mode==='bebas'?'Pilih pulaumu':info.judul
    $('.peta-titik').hidden=mode==='bebas'
    $('.worlds').hidden=$('.pager').hidden=mode!=='bebas'
    for(const b of akar.querySelectorAll('.peta-mode button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
  }

  // --- Tata letak ---------------------------------------------------------------------------------------
  const kotak=e=>e.getBoundingClientRect()
  function ruang(){
    const a=kotak(akar),atas=kotak($('.peta-atas')).bottom-a.top,bar=kotak($('.peta-mode')),p=panel.hidden?null:kotak(panel)
    return rebah?{atas:atas+4,kiri:10,kanan:p?a.right-p.left+8:10,bawah:a.bottom-bar.top+4}:{atas:atas+6,kiri:6,kanan:6,bawah:a.bottom-(p||bar).top+4}
  }
  const pandangan=()=>{const o={l:L,t:TT,aman:ruang()};return pilih?T.pandanganTempat(g,pilih-1,o):T.pandanganPlanet(g,o)}
  /** Pindahkan tombol ke titiknya. Dipanggil tiap kamera bergerak, juga oleh gambar datar. */
  function letakkan(proyeksi){
    const k=T.ukuranKoin(L,TT),r=pilih?ruang():null,letak=titikan.map((_,i)=>proyeksi(i))
    titikan.forEach((b,i)=>{
      const q=letak[i]
      b.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`
      // Saat mendekat, tombol yang keluar layar, tertutup kartu, atau menimpa titik lain tidak boleh ikut terfokus.
      const luar=pilih&&pilih!==i+1&&(q.x<k/2||q.x>L-k/2||q.y<r.atas+k/2||q.y>TT-r.bawah-k/2||q.x>L-r.kanan-k/2||letak.some((o,j)=>j!==i&&(j===pilih-1||j<i)&&Math.hypot(o.x-q.x,o.y-q.y)<k+3))
      b.classList.toggle('luar',!!luar)
    })
  }
  function gambarDatar(){
    const lama=langit.querySelector('.peta-datar')
    if(mode==='bebas'||S?.planet){lama?.remove();return}
    const s=gambarPlanet(g,kam,L,TT,titik.map(t=>t.status))
    lama?lama.outerHTML=s:langit.insertAdjacentHTML('beforeend',s)
  }
  const letakPulau=()=>{const a=kotak(akar);return dunia.filter(d=>!d.hidden).map(d=>{const r=kotak(d.querySelector('.pulau'));return {x:r.left-a.left,y:r.top-a.top,l:r.width,t:r.height}})}
  const datar=i=>{const q=T.tempat[g][i];return T.proyeksi(kam,[q.x,.3,q.z],L,TT)}
  /** Hitung ulang pandangan dari ukuran layar, mode dan pilihan sekarang, lalu susun tombol dan dunianya. */
  function tata({langsung=false}={}){
    L=akar.clientWidth;TT=akar.clientHeight
    if(!L||!TT)return
    rebah=L>TT
    akar.style.setProperty('--koin',T.ukuranKoin(L,TT)+'px')
    akar.classList.toggle('tanpa-nama',!T.adaNama(L,TT))
    const o={g,mode,halaman,langsung,keadaan:titik.map(t=>t.status),terakhir:titikKila()}
    if(mode==='bebas'){o.letak=letakPulau();gambarDatar()}
    else{
      o.kam=kam=pandangan()
      if(!planet3D||!S?.tiba){letakkan(datar);gambarDatar()}
    }
    S?.tampilkan(o)
    // Gerak yang dikurangi: kamera langsung sampai, gambarnya memudar masuk.
    if(diam&&tampak&&!langsung)kanvas.animate([{opacity:.15},{opacity:1}],{duration:260,easing:'ease-out'})
  }

  // --- Tindakan -----------------------------------------------------------------------------------------
  function aturPilih(n,{fokus=false,suara=true}={}){
    if(mode==='bebas'||n===pilih)return
    const lama=pilih
    pilih=n
    sound.stop()
    if(suara)sound.play('tap')
    tulisPanel();tulisTitik();tata()
    if(!diam)panel.animate([{opacity:.2,transform:rebah?'translateX(14px)':'translateY(14px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.3,1)'})
    if(fokus)(n?$('.peta-utama'):titikan[(lama||1)-1]).focus({preventScroll:true})
  }
  function aturMode(m){
    if(m===mode)return
    mode=m
    pilih=0
    simpanan.aturPilihan('petaMode',m)
    sound.stop();sound.play('tap')
    tulisMode();tulisPanel();tulisTitik();tulisHalaman();tata()
    $(m==='bebas'?'.worlds':'.peta-titik').animate([{opacity:0},{opacity:1}],{duration:320,delay:tampak&&!diam?260:0,fill:'backwards'})
  }
  function aturHalaman(n){
    n=Math.min(2,Math.max(0,n))
    if(n===halaman)return
    const arah=Math.sign(n-halaman)
    halaman=n
    simpanan.aturPilihan('petaHalaman',n)
    sound.stop();sound.play('tap')
    tulisHalaman();tata()
    if(!diam)$('.worlds').animate([{opacity:0,transform:`translateX(${arah*46}px)`},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'})
  }

  // --- Dunia 3D -----------------------------------------------------------------------------------------
  function padam3D(e){
    if(e)console.warn('Dunia 3D peta tidak dipakai',e)
    const s=S
    S=null;planet3D=tampak=false
    akar.classList.remove('ada-3d')
    for(const a of dunia)a.classList.remove('ada')
    kanvas?.remove();kanvas=null
    try{s?.bongkar()}catch{/* konteksnya sudah hilang */}
    if(!mati)tata()
  }
  /** Dunianya sudah layak dilihat: mulai bergerak, lalu pudarkan masuk di atas gambar datar. */
  function munculkan(){
    if(!S||tampak)return
    tampak=true
    if(!uji?.henti)S.M.mulai()
    akar.classList.add('ada-3d')
    kanvas.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out'})
    ingatLuring()
  }
  const kait={hilang:padam3D,tampak:()=>tampak,
    gerak(){if(planet3D&&S?.tiba&&mode!=='bebas')letakkan(i=>S.titik(i))},
    planet(n){
      if(mati||n!==g)return
      munculkan()
      planet3D=true
      const d=langit.querySelector('.peta-datar')
      // Gambar datarnya memudar di atas dunia 3D yang sudah berada di tempat yang sama.
      if(d)d.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'}).finished.then(()=>d.remove(),()=>{})
      kait.gerak()
    },
    pulau(n){
      if(mati)return
      munculkan()
      for(const [i,a] of dunia.entries())if(Math.floor(i/3)===n)a.classList.add('ada')
    }}
  async function pasang3D(){
    try{
      if(titipan){
        clearTimeout(titipan.jam);({S,kanvas}=titipan);titipan=null
        S.sambung(kait)
        tampak=true
        akar.classList.add('ada-3d')
        for(const [i,a] of dunia.entries())a.classList.toggle('ada',S.adaHalaman(Math.floor(i/3)))
      }else{
        const {buatPanggung}=await import('./peta/panggung.mjs')
        if(mati)return
        kanvas=document.createElement('canvas')
        kanvas.className='peta-kanvas'
        S=buatPanggung(kanvas,{mutu:uji?.mutu||simpanan.pilihan('mutu',null)||undefined,uji,diam,polos:polos(),...kait})
      }
      if(uji)globalThis.peta={S,tata,get siap(){return mode==='bebas'?S?.adaHalaman(halaman):planet3D},get mode(){return mode},get pilih(){return pilih},get halaman(){return halaman}}
      langit.prepend(kanvas)
      S.ukur(akar.clientWidth,akar.clientHeight)
      tata()
    }catch(e){if(!mati)padam3D(e)}
  }
  /** Kila berdiri di episode terakhir jenjang ini, atau di titik yang sedang menunggu. */
  function titikKila(){
    const t=simpanan.terakhir(),l=t&&letakEpisode(t.id)
    return (l&&l.musim===g?l.bab:ajakan(titik).tuju||6)-1
  }

  // --- Pendengar ----------------------------------------------------------------------------------------
  dengar($('.arc-grade select'),'change',e=>{location.hash=alamat(e.target.value)})
  dengar($('.peta-jurnal'),'click',async()=>{
    sound.play('tap')
    try{const {bukaJurnal}=await import('./jurnal.mjs');if(!mati){titikJurnal(true);bukaJurnal(api,g)}}
    catch(e){console.error(e);api.toast?.('Jurnal belum bisa dibuka. Coba lagi saat tersambung internet.')}
  })
  function titikJurnal(lihat){
    const n=simpanan.daftarTanda().length
    if(lihat)simpanan.aturPilihan('petaTanda',n)
    $('.peta-jurnal i').hidden=n<=simpanan.pilihan('petaTanda',0)
  }
  dengar($('.peta-mode'),'click',e=>{const b=e.target.closest('button');if(b)aturMode(b.dataset.mode)})
  dengar(maju,'click',()=>aturHalaman(halaman+1))
  dengar(mundur,'click',()=>aturHalaman(halaman-1))
  dengar($('.peta-titik'),'click',e=>{const b=e.target.closest('.titik');if(b)aturPilih(Number(b.dataset.bab)===pilih?0:Number(b.dataset.bab),{fokus:e.detail===0})})
  dengar(panel,'click',e=>{
    if(e.target.closest('.peta-tutup'))aturPilih(0,{fokus:e.detail===0})
    const t=e.target.closest('.peta-tuju')
    if(t)aturPilih(ajakan(titik).tuju,{fokus:e.detail===0})
  })
  for(const a of dunia)dengar(a,'click',()=>simpanan.aturPilihan('petaHalaman',halaman))
  dengar(akar,'keydown',e=>{
    S?.M.bangun()
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'&&pilih){e.preventDefault();aturPilih(0,{fokus:true});return}
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
    if(!d||e.target.closest('select'))return
    if(mode==='bebas'){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();aturHalaman(halaman+d)}return}
    const i=titikan.indexOf(e.target.closest('.titik'))
    if(pilih){e.preventDefault();aturPilih((pilih-1+d+6)%6+1,{fokus:true})}
    else if(i>=0){e.preventDefault();titikan[(i+d+6)%6].focus({preventScroll:true})}
  })

  // Satu jari: geser untuk memutar planet sedikit atau membalik halaman, ketuk bangunan untuk memilihnya.
  let jari=null,barusGeser=-Infinity
  dengar(akar,'pointerdown',e=>{
    S?.M.bangun()
    if(e.button||jari||e.target.closest('.peta-atas,.peta-panel,.peta-mode,.pager'))return
    jari={id:e.pointerId,x:e.clientX,y:e.clientY,geser:false}
  })
  dengar(window,'pointermove',e=>{
    if(!jari||e.pointerId!==jari.id)return
    const dx=e.clientX-jari.x,dy=e.clientY-jari.y
    if(!jari.geser&&Math.hypot(dx,dy)>9)jari.geser=true
    if(!jari.geser)return
    if(mode==='bebas')S?.seret(diam?0:dx)
    else S?.putar(dx,dy)
  })
  const angkat=e=>{
    if(!jari||e.pointerId!==jari.id)return
    const {geser,x,y}=jari,dx=e.clientX-x
    jari=null
    if(geser){
      S?.lepas()
      barusGeser=performance.now()
      if(mode==='bebas'&&e.type==='pointerup'&&Math.abs(dx)>42)aturHalaman(halaman-Math.sign(dx))
      return
    }
    if(e.type!=='pointerup'||e.target.closest('.titik,.world'))return
    // Ketukan saat kamera masih di jalan melewati sisa perjalanannya.
    if(S?.terbang){S.loncat();return}
    if(mode==='bebas')return
    const r=kotak(akar),px=x-r.left,py=y-r.top
    let dekat=0,jarak=1e9
    for(let i=0;i<6;i++){
      const q=T.tempat[g][i],p=planet3D?S.proyeksi([q.bangunan[0],q.tinggi*.45,q.bangunan[1]]):T.proyeksi(kam,[q.bangunan[0],q.tinggi*.45,q.bangunan[1]],L,TT),d=Math.hypot(p.x-px,p.y-py)
      if(d<jarak&&d<p.s*2.1){jarak=d;dekat=i+1}
    }
    if(dekat)aturPilih(dekat)
    else if(pilih)aturPilih(0)
  }
  dengar(window,'pointerup',angkat)
  dengar(window,'pointercancel',angkat)
  // Klik yang lahir dari geseran bukan pilihan anak.
  dengar(akar,'click',e=>{if(e.detail&&performance.now()-barusGeser<350&&e.target.closest('.world,.titik')){e.preventDefault();e.stopPropagation()}},true)
  dengar(akar,'dragstart',e=>e.preventDefault())
  // Kunci pendamping atau tab lain bisa mengubah keadaan titik saat peta sedang terbuka.
  const refresh=()=>{if(!mati){bacaTitik();tulisTitik();tulisPanel();titikJurnal();tata()}}
  lepas.push(simpanan.pantau(refresh))
  const pengukur=new ResizeObserver(()=>{if(!mati&&(akar.clientWidth!==L||akar.clientHeight!==TT)){S?.ukur(akar.clientWidth,akar.clientHeight);tata({langsung:true})}})

  tulisMode();tulisTitik();tulisHalaman();tulisPanel();titikJurnal();tata()
  if(kembali>=0)dunia[kembali].focus({preventScroll:true})
  pengukur.observe(akar)
  simpanan.aturPilihan('petaMode',mode)
  let tunda=0
  if(muat3D(uji)&&!(uji&&uji.saklar.dunia===0)){
    if(titipan)pasang3D()
    // Kerangka digambar dulu supaya tombolnya bisa langsung diketuk, baru dunia 3D diunduh.
    else tunda=requestAnimationFrame(()=>{tunda=setTimeout(pasang3D,40)})
  }else buangTitipan()
  return {refresh,destroy(){
    if(mati)return
    mati=true
    cancelAnimationFrame(tunda);clearTimeout(tunda)
    pengukur.disconnect()
    for(const f of lepas)f()
    delete document.body.dataset.peta
    if(uji)delete globalThis.peta
    if(!S)return
    if(tampak&&/^#\/arena(\/|$)/.test(location.hash)){
      S.sambung({hilang:buangTitipan,tampak:()=>true})
      titipan={S,kanvas,jam:setTimeout(buangTitipan,4000)}
    }else{S.bongkar();kanvas.remove()}
    S=null
  }}
}
