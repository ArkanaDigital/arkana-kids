import {usePack} from '../jalur/unduh.mjs'
// Jurnal: tanda yang sudah ditemukan anak, doa, dan penjelasan terbuka untuk orang tua dan guru.
import {tanda,tandaMain,doa,bismillah,pendamping,sumber} from './tanda.mjs'
import {musim,idEpisode} from './naskah.mjs'
import {aman} from './hud.mjs'
import {ayatHtml,qari,asmaHtml,amatiHtml,renunganHtml,ucapanTanda} from './kartu.mjs'

const permainan={laut:'Laut Bintang',angkasa:'Roket Angka',pasar:'Pasar Ceria',kereta:'Kereta Angka',pulau:'Pulau Kubus',
  ingatan:'Kotak Kejutan',kastel:'Kastel Ajaib',timbang:'Timbang Tepat',pola:'Jejak Pola'}
const segel='<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M20 1l5.6 6h8.2v8.2L40 20l-6.2 5.6v8.2h-8.2L20 39l-5.6-5.2H6.2v-8.2L0 20l6.2-4.8V7h8.2Z"/><circle cx="20" cy="20" r="7.5"/></svg>'

let gaya
const muatGaya=()=>gaya??=new Promise(r=>{
  const l=document.createElement('link')
  l.rel='stylesheet';l.href=new URL('./jurnal.css',import.meta.url).href
  l.onload=l.onerror=()=>r()
  document.head.append(l)
})

/** Tujuh halaman musim, lalu satu halaman Main bebas. */
const halaman=[...musim.map((m,g)=>({nama:m.judul,isi:m.episode.map((e,i)=>({id:idEpisode(g,i+1),tanda:tanda[e.id],asal:e.judul}))})),
  {nama:'Main bebas',isi:Object.entries(tandaMain).map(([id,t])=>({id,tanda:t,asal:permainan[id]}))}]

export async function bukaJurnal(api,g=0,{langsung}={}){
  const {simpanan,sound,showDialog,listen,book}=api
  await muatGaya()
  let bagian='tanda',nomor=Math.min(7,Math.max(0,g)),buka=null
  const ada=id=>simpanan.tandaDitemukan(id),jumlah=()=>simpanan.daftarTanda().length
  if(langsung){nomor=halaman.findIndex(h=>h.isi.some(x=>x.id===langsung));buka=langsung}
  showDialog('Jurnal','<div class="jurnal"></div>')
  const wadah=document.querySelector('#panel .jurnal')

  let paket
  wadah.closest('dialog').addEventListener('close',()=>paket?.abort(),{once:true})
  const tab=(id,teks)=>`<button type="button" role="tab" data-bagian="${id}" aria-selected="${bagian===id}">${teks}</button>`
  function daftar(){
    const h=halaman[nomor],kelas=nomor<7?book.levels[nomor].name:'Semua umur'
    return `<div class="jurnal-musim">
      <button type="button" class="jurnal-geser" data-geser="-1" aria-label="Halaman sebelumnya"${nomor?'':' disabled'}>‹</button>
      <p><b>${aman(h.nama)}</b><small>${aman(kelas)} · ${h.isi.filter(x=>ada(x.id)).length} dari ${h.isi.length} tanda</small></p>
      <button type="button" class="jurnal-geser" data-geser="1" aria-label="Halaman berikutnya"${nomor<7?'':' disabled'}>›</button>
    </div>
    <ul class="jurnal-daftar">${h.isi.map(x=>ada(x.id)?
      `<li><button type="button" data-tanda="${x.id}">${segel}<span><b>${aman(x.tanda.judul)}</b><small>${aman(x.asal)}</small></span></button></li>`:
      `<li class="kosong">${segel}<span><b>Belum ditemukan</b><small>${aman(x.asal)}</small></span></li>`).join('')}</ul>
    <p class="jurnal-catatan">${jumlah()?`Sudah ${jumlah()} tanda kamu temukan. Alhamdulillah.`:'Tanda pertama menunggumu di petualangan.'}</p>`
  }
  function satu(){
    const {tanda:t,asal}=halaman[nomor].isi.find(x=>x.id===buka)
    return `<button type="button" class="jurnal-kembali" data-kembali>‹ Semua tanda</button>
      <p class="pt-tanda-label">${aman(asal)}</p><h3>${aman(t.judul)}</h3>${amatiHtml(buka,t)}${renunganHtml(t)}${ayatHtml(t.ayat)}${asmaHtml(t.asma,t.ayat)}
      ${listen(ucapanTanda(t).join('\n'),'Dengarkan renungan')}${bacaan}`
  }
  const lipatan=(judul,isi,buka='')=>`<details${buka}><summary>${judul}</summary>${isi}</details>`
  const butir=d=>`<dl>${d.map(x=>`<dt>${aman(x.judul)}</dt><dd>${aman(x.isi)}</dd>`).join('')}</dl>`
  const bacaan=`<p class="jurnal-catatan">Baca bersama pendamping. Terjemahan belum tersedia. Tilawah dari MP3Quran dapat disimpan. Sumber lain tersedia di halaman ${qari}.</p>`
  const isi={
    tanda:()=>buka?satu():daftar(),
    doa:()=>`<h3>Memulai</h3>${ayatHtml(bismillah)}<h3>Naik kendaraan</h3><p>Baca bersama pendamping. Perhatikan bagian doa mulai dari ayat 13.</p>${ayatHtml(doa.safar)}
      ${bacaan}`,
    pendamping:()=>`<h3>Tilawah tanpa internet</h3>
      <p>Yasser Al-Dosari · 70 rekaman dari <a href="https://mp3quran.org/eng/yasser" target="_blank" rel="noreferrer">MP3Quran</a>. Paket ini mencakup seluruh rujukan di tiga pelajaran. Pilih Simpan untuk menyimpan semuanya. Unduhan kegiatan juga menyertakan bacaannya masing-masing.</p>
      <button type="button" class="btn" data-pack disabled>Periksa paket</button> <span role="status" data-download></span>
      <p>${aman(pendamping.pembuka)}</p>
      ${lipatan('Yang didengar dan dilihat anak',butir(pendamping.lapisSadar),' open')}
      ${lipatan('Yang terasa dari dunianya',butir(pendamping.lapisRasa),' open')}
      ${lipatan('Mendampingi anak',`<ul>${pendamping.cara.map(x=>`<li>${aman(x)}</li>`).join('')}</ul>`)}
      ${lipatan('Batas yang kami jaga',`<ul>${pendamping.batas.map(x=>`<li>${aman(x)}</li>`).join('')}</ul>`)}
      ${lipatan('Sumber ayat',`<p>${aman(sumber.nama)}, dibuka ${aman(sumber.diakses)}. <a href="${aman(sumber.url)}" target="_blank" rel="noreferrer">Buka Tanzil</a></p><p>Pemilihan ayat dan renungan masih menunggu telaah ahli. Tilawah dari MP3Quran masih menunggu pemeriksaan dengar. Sumber lain tersedia di halaman ${qari}.</p>`)}`
  }
  function gambar(fokus){
    sound.stop()
    wadah.innerHTML=`<div class="jurnal-tab" role="tablist" aria-label="Bagian jurnal">${tab('tanda','Tandaku')}${tab('doa','Doa')}${tab('pendamping','Untuk pendamping')}</div>
      <div class="jurnal-isi" role="tabpanel">${isi[bagian]()}</div>`
    paket?.abort()
    if(bagian==='pendamping'){
      paket=new AbortController()
      usePack(wadah,'Y89',paket.signal)
    }
    if(fokus)wadah.querySelector(fokus)?.focus({preventScroll:true})
    wadah.closest('dialog').scrollTop=0
  }
  wadah.addEventListener('click',e=>{
    if(e.target.closest('a'))sound.stop()
    const b=e.target.closest('button')
    if(!b)return
    const {bagian:ke,geser,tanda:id}=b.dataset
    if(ke){bagian=ke;buka=null;gambar(`[data-bagian=${ke}]`)}
    else if(geser){nomor=Math.min(7,Math.max(0,nomor+Number(geser)));gambar(`[data-geser="${geser}"]:not([disabled])`)}
    else if(id){buka=id;gambar('[data-kembali]')}
    else if('kembali' in b.dataset){const lalu=buka;buka=null;gambar(`[data-tanda="${lalu}"]`)}
    else return
    sound.play('tap')
  })
  gambar()
}
