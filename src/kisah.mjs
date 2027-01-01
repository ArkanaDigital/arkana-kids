// Daftar suara dan dokumen telaah untuk game Tauhid dan kisah, keduanya dari naskah yang sama: node src/kisah.mjs
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {semuaUjaran,urai} from '../web/jalur/kisah-langkah.mjs'
import {jenisTauhid,temaTauhid,tauhid} from '../web/jalur/tauhid-isi.mjs'
import {alamatRiwayat,namaRiwayat,rujukanTauhid} from '../web/jalur/tauhid-dalil.mjs'
import {riwayat,terjemah} from '../web/jalur/tauhid-nas.mjs'
import {ibadah} from '../web/jalur/ibadah-naskah.mjs'
import {ibadahIsi,rujukanIbadah} from '../web/jalur/ibadah-isi.mjs'
import {riwayatIbadah,terjemahIbadah} from '../web/jalur/ibadah-nas.mjs'

/** Yang dibaca pengisi suara. Lambang dan tanda petik ditulis supaya terucap wajar. */
export const teksSuara=t=>t.replaceAll('ﷺ','shallallahu ‘alaihi wa sallam').replace(/[“”]/g,'')
export function daftarSuara(){
  const lihat=new Map(),baris=[]
  for(const {kode,role,text} of semuaUjaran()){
    const suara=teksSuara(text),kunci=role+'|'+suara
    // Kalimat yang sama cukup direkam sekali.
    if(lihat.has(kunci))baris.push({kode,role,sama:lihat.get(kunci)})
    else{lihat.set(kunci,kode);baris.push({kode,role,text:suara})}
  }
  const unik=baris.filter(b=>b.text)
  return {catatan:'Naskah rekaman. sama = pakai rekaman kode itu.',kalimat:baris.length,rekaman:unik.length,huruf:unik.reduce((n,b)=>n+b.text.length,0),baris}
}
const oleh={guru:'Guru',kila:'Kila',tera:'Tera',lipat:'Lipat'}
const nas={...terjemah,...terjemahIbadah},kabar={...riwayat,...riwayatIbadah}
const tautan=r=>r.sunnah?'https://sunnah.com/'+r.sunnah:alamatRiwayat(r)
/** Satu kegiatan: percakapan, permainan, kartu Tanda dan dalilnya. */
function satu(id,t,langkah,[ayat,hadis=[]],arab=false){
  const b=[],kata=(u,awal='')=>b.push(`${awal}**${oleh[u.role]}:** ${u.text}`),sikap={takbir:'mengangkat tangan',sedekap:'bersedekap',rukuk:'rukuk',berdiri:'berdiri tegak',sujud:'sujud',duduksalat:'duduk',salamkanan:'menoleh ke kanan',salamkiri:'menoleh ke kiri',suap:'menyuap dengan tangan kanan'}
  for(const l of langkah){
    if(l.jenis==='babak')b.push(`\n**${l.judul}**\n`)
    else if(l.jenis==='kata')kata(l.baris,'- ')
    else if(l.jenis==='sikap'&&l.detik>.3)b.push(`- *Robot mainan ${sikap[l.ke]}.*`)
    else if(l.jenis==='susun')b.push(`- *Anak menyusun:* ${l.potong.join(' ')}`)
    else if(l.jenis==='pilih'){kata(l.tanya,'- *Pertanyaan.* ');for(const p of l.pilihan)b.push(`  - ${p.benar?'Benar':'Keliru'}: ${p.jawab.text} → ${p.umpan.text}`)}
    else if(l.jenis==='pilah'){b.push(`- *Anak memilah ke:* ${l.zona.map(z=>z.nama.text).join(', ')}`);for(const x of l.barang)b.push(`  - ${x.kata.text} ${l.zona.map(z=>`[${z.nama.text}: ${x.zona[z.kode].ya?'benar':'keliru'}] ${x.zona[z.kode].umpan.text}`).join(' ')}`)}
    else if(l.ajakan)b.push(`- *Anak bermain:* ${l.ajakan.text}${l.umpan?` (bila keliru: ${l.umpan.text})`:''}`)
  }
  return [b.join('\n')+'\n',`**Tanda.** ${t.pesan} ${t.tanya}\n\n**Di rumah.** ${t.home}\n`,'**Dalil**\n\n'+ayat.map(a=>{
    const [x,y=x]=a.ayat.split('–').map(Number),r=[]
    for(let i=x;i<=y;i++)r.push(nas[a.nomorSurah+':'+i])
    return `- [QS ${a.surah} ${a.nomorSurah}:${a.ayat}](https://quranenc.com/id/browse/indonesian_affairs/${a.nomorSurah}/${x}) ${r.join(' ')}`
  }).concat(hadis.map(k=>{const r=kabar[k];return `- [${r.kitab+(r.no?' '+r.no:'')}](${tautan(r)}), dari ${r.perawi}, ${r.derajat}. ${r.arti?'Terjemahan HadeethEnc':'Ringkasan'}: ${r.arti||r.inti}${r.arab&&arab?'\n\n  > '+r.arab+'\n':''}`})).join('\n')+'\n']
}
export function dokumen(){
  const isi=[`# Naskah Tauhid untuk ditelaah

Dibuat dari naskah aplikasi dengan \`node src/kisah.mjs\`. Jangan disunting langsung; ubah [naskahnya](../web/jalur/tauhid-naskah.mjs), lalu jalankan lagi.

Isinya tujuh tema. Tiap tema punya satu game, satu kisah nabi dan satu kisah sahabat. Guru hanya bercerita. Tidak ada suara tokoh untuk nabi atau sahabat, dan mereka tidak digambarkan. Semua isi masih menunggu telaah ustaz.

Mohon periksa pilihan dalil, ringkasan kisah, bahasa untuk anak, serta jawaban yang ditandai benar.
`]
  for(const g of temaTauhid.keys()){
    isi.push(`## ${g?'Kelas '+g:'PAUD / TK'} · ${temaTauhid[g][0]}\n\n${temaTauhid[g][1]}\n`)
    for(const j in jenisTauhid){
      const id=j+g,t=tauhid[id]
      isi.push(`### ${id} · ${t.title}\n\n${jenisTauhid[j]}. ${t.goal}\n`,...satu(id,t,urai(id).langkah,rujukanTauhid[id]))
    }
  }
  return isi.join('\n')
}
export function dokumenIbadah(){
  const isi=[`# Naskah Ibadah dan Akidah untuk ditelaah

Dibuat dari naskah aplikasi dengan \`node src/kisah.mjs\`. Jangan disunting langsung; ubah [naskahnya](../web/jalur/ibadah-naskah.mjs), lalu jalankan lagi.

Tujuh game, satu untuk tiap kelas. Urutan materinya mengikuti buku tauhid dan fikih sekolah dasar Arab Saudi. Semua isi **menunggu telaah ustaz** dan belum dipasang di aplikasi.

## Aturan yang dipakai

- Allah, para nabi, para sahabat dan malaikat tidak digambarkan dalam bentuk apa pun.
- Robot adalah mainan peraga. Robot tidak salat, tidak berbicara, dan tidak mewakili nabi atau sahabat.
- Azan, doa dan ayat tidak dibacakan oleh suara buatan. Tilawah memakai rekaman asli Yasser Al-Dosari. Guru hanya menyebut potongan lafaz untuk menerangkan artinya.
- Sesudah bermain, anak diajak mempraktikkan bersama orang tua.

## Yang paling perlu diperiksa

1. **I1, mengusap kepala.** Peragaan mengikuti buku sekolah Saudi: seluruh kepala satu kali, sekalian dengan telinga. Cara yang umum di mazhab Syafi‘i ditulis di catatan pendamping.
2. **I1, bismillah.** Guru mengajarkannya tanpa menyebut wajib atau sunah.
3. **I3, letak tangan, duduk terakhir dan qunut.** Tidak dinilai di dalam game. Perbedaannya disebut di catatan pendamping.
4. **I4, tiga macam tauhid.** Periksa contoh kalimat dan pembagiannya.
5. **I5, lafaz azan yang disebut Guru.** Hanya tiga lafaz, diucapkan biasa, tanpa dilagukan. Apakah ini tepat?
6. **I6, jimat.** Periksa apakah bahasanya cukup jelas dan tetap santun.
7. Semua jawaban yang ditandai benar.
`]
  for(const [id,t] of Object.entries(ibadahIsi))isi.push(`## ${id} · ${+id[1]?'Kelas '+id[1]:'PAUD / TK'} · ${t.title}\n`,...satu(id,t,urai(id,ibadah).langkah,rujukanIbadah[id],true))
  return isi.join('\n')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const akar=new URL('../',import.meta.url),{baris,...kepala}=daftarSuara()
  writeFileSync(new URL('audio/tauhid.json',akar),JSON.stringify(kepala).slice(0,-1)+',"baris":[\n'+baris.map(b=>JSON.stringify(b)).join(',\n')+'\n]}\n')
  writeFileSync(new URL('docs/kisah-tauhid.md',akar),dokumen())
  writeFileSync(new URL('docs/ibadah.md',akar),dokumenIbadah())
  console.log(kepala)
}
