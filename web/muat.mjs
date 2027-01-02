// Bilah muat: helikopter Kila maju setiap kali satu berkas yang ditunggu benar-benar selesai diunduh.
// Daftar berkasnya sudah diketahui, jadi semua modul diminta sekaligus, bukan berantai satu demi satu.
import {potret} from './petualangan/potret.mjs'
import {facesVisible} from './wajah.mjs'
import {berkas} from './muat-daftar.mjs'

export const helikopter=polos=>`<svg viewBox="0 0 132 92" aria-hidden="true">
  <path d="M74 44 120 32l3 8-44 20Z" fill="#e2553d"/><path d="M114 20h9l2 22h-7Z" fill="#c8432d"/><g class="pk-ekor"><path d="M121 19v24" stroke="#33485c" stroke-width="3.4" stroke-linecap="round"/><circle cx="121" cy="31" r="3" fill="#f3b83a"/></g>
  <path d="M30 80h50M40 68v12M68 68v12" stroke="#33485c" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M52 22c22 0 36 11 36 26S74 72 52 72 14 64 14 50s16-28 38-28Z" fill="#ef6a4c"/><path d="M15 54c4 12 18 18 37 18 20 0 33-8 36-20-10 6-22 8-36 8s-28-1-37-6Z" fill="#d94f36"/>
  <path d="M20 48c0-12 13-20 30-20v26H26c-4 0-6-2-6-6Z" fill="#bfeaf7" stroke="#fff3da" stroke-width="3"/><g transform="translate(23 26) scale(1.16)">${potret('kila',polos).replace(/<\/?svg[^>]*>/g,'')}</g>
  <rect x="58" y="32" width="19" height="17" rx="6" fill="#bfeaf7" stroke="#fff3da" stroke-width="3"/><path d="M52 22v-9" stroke="#33485c" stroke-width="4"/>
  <g class="pk-baling"><rect x="2" y="7" width="100" height="6" rx="3" fill="#33485c"/></g><circle cx="52" cy="10" r="5" fill="#f3b83a"/></svg>`
const pulau='<svg class="muat-pulau" viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="35" rx="29" ry="9" fill="#fff" opacity=".7"/><path d="M5 34c3-12 13-16 25-16s22 4 25 16c-6 6-44 6-50 0Z" fill="#f0cf8d"/><path d="M11 27c4-7 11-9 19-9s15 2 19 9c-8 5-30 5-38 0Z" fill="#7fb256"/><path d="M30 22V3" stroke="#8d5c34" stroke-width="3" stroke-linecap="round"/><path d="M31 3 47 8.500 31 14Z" fill="#ef6a4c"/></svg>'

/** Titik masuk tiap alamat. `boleh` menahan unduhan bonus yang pintunya masih terkunci. */
export function akarRute(alamat,boleh=()=>true){
  const [,a,b,c]=alamat.split('/'),bonus=(...x)=>['/bonus/bonus.mjs','/bonus/bonus.css',...x]
  if(a==='jelajah'){
    const isi={S:['lab'],T:['bengkel'],F:['final'],B:['bahasa'],R:['karya','karya-soal-ruang','karya/'+b.toLowerCase()],L:['karya','karya-soal-ipa','karya/'+b.toLowerCase()],X:['coba','coba-naskah','coba/'+b.toLowerCase()],Y:['coba','coba-naskah','coba/'+b.toLowerCase()]}[b?.[0]]||['kisah']
    return ['/jalur/jalur.mjs',...isi.map(n=>'/jalur/'+n+'.mjs'),...(/^[SFT]/.test(b)?[]:bonus('/bonus/dunia.mjs'))]
  }
  if(/^(ipa|tauhid|bahasa|ruang|tilawah|lembar|tanda|jurnal)$/.test(a)&&(a!=='jurnal'||b))return ['/jalur/jalur.mjs']
  if(a==='halaman')return bonus('/bonus/halaman.mjs','/bonus/dunia.mjs')
  if(a==='pintu')return bonus()
  if(a==='bonus'||a==='cerita')return boleh(b)?bonus('/bonus/dunia.mjs',a==='cerita'?'/bonus/cerita.mjs':'/bonus/game/'+b+'.mjs'):bonus()
  if(a==='peta')return ['/peta/peta.mjs','/peta/peta.css']
  if(a==='pulau')return ['/pulau.mjs']
  if(a==='arena'||a==='main')return ['/arena.mjs']
  if(/^\/petualangan\/[0-6]\/[1-6]$/.test(alamat)){
    const e='e'+String(b*6+Number(c)).padStart(2,'0'),d='/petualangan/'
    return [...['petualangan.css','main.mjs','mesin/dunia.mjs','mesin/tokoh.mjs','tanda.mjs','cerita.mjs'].map(n=>d+n),...['dunia.mjs',e+'.mjs','dunia/'+e+'.mjs'].map(n=>d+'musim'+b+'/'+n)]
  }
  return []
}
/** Meja 3D IPA dan bengkel. Diunduh sesudah tombolnya tampil, jadi tidak ikut akarRute. */
export function akarMeja(pelajaran){
  return ['/jalur/panggung.mjs','/jalur/alat-'+(pelajaran==='T'?'bengkel':'ipa')+'.mjs']
}
/** Semua berkas di belakang titik masuk itu, mengikuti impor statisnya. */
export function susun(akar){
  const ada=new Set()
  const telusur=n=>{if(ada.has(n))return;ada.add(n);for(const i of berkas[n]?.[1]||[])telusur(nama[i])}
  akar.forEach(telusur)
  return [...ada]
}
const nama=Object.keys(berkas),bobot=n=>berkas[n]?.[0]??8

const selesai=new Set(),diminta=new Set()
let daftar=[],awal=4,batas=92,p=4,mulai=0
const layar=()=>document.querySelectorAll('.muat[data-muat]')
function gambar(){
  const total=daftar.reduce((n,f)=>n+bobot(f),0),dapat=daftar.reduce((n,f)=>n+(selesai.has(f)?bobot(f):0),0)
  p=Math.max(p,awal+(batas-awal)*(total?dapat/total:1))
  for(const el of layar())aturBilah(el,p)
}
export function aturBilah(el,nilai){
  el.style.setProperty('--p',nilai.toFixed(1));el.setAttribute('aria-valuenow',Math.round(nilai))
}
/** Mulai menunggu berkas ini. Kalau bilah sebelumnya masih tampil, helikopternya melanjutkan dari tempatnya. */
export function muatkan(akar,sampai=92){
  const tampil=layar().length
  // Alamat asing bisa menunjuk berkas yang tidak ada. Yang tidak terdaftar tidak diminta.
  daftar=susun(akar).filter(f=>berkas[f]&&!selesai.has(f))
  awal=p=tampil?p:4;batas=Math.max(sampai,awal)
  if(!tampil)mulai=performance.now()
  for(const f of daftar){
    if(!f.endsWith('.mjs')||diminta.has(f))continue
    diminta.add(f)
    document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:f}))
  }
  gambar()
}
const isi=()=>`<span class="muat-jalur"><i></i></span>${pulau}<span class="muat-geser"><span class="muat-heli">${helikopter(!facesVisible())}</span></span>`
export const bilah=()=>`<span class="muat" data-muat role="progressbar" aria-label="Memuat" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}" style="--p:${p.toFixed(1)}">${isi()}</span>`
/** Layar tunggu. Baru terlihat setelah 0,3 detik, supaya yang cepat terbuka tidak berkedip. */
export const tunggu=(teks,kelas='')=>`<div class="loading muat-tunggu ${kelas}" style="animation-delay:${Math.round(mulai+300-performance.now())}ms">${bilah()}<p role="status">${teks}</p></div>`

if(globalThis.document){
  new PerformanceObserver(l=>{
    for(const e of l.getEntries())selesai.add(new URL(e.name).pathname)
    gambar()
  }).observe({type:'resource',buffered:true})
  // Layar pertama sudah ada di index.html. Tautan langsung ke satu kegiatan masih harus memuat isinya sesudah ini.
  for(const el of layar())el.innerHTML=isi()
  muatkan(['/app.mjs','/buku.json','/percobaan.json'],location.hash.length>2?45:96)
  document.querySelector('script[src="/app.mjs"]')?.addEventListener('error',()=>{
    const el=document.querySelector('#utama>.loading')
    if(!el)return
    el.innerHTML='<p>Aplikasi belum bisa dibuka. Periksa koneksi internetmu.</p><button class="btn">Coba lagi</button>'
    el.querySelector('button').onclick=()=>location.reload()
  })
}
