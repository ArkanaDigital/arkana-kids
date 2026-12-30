// Daftar suara dan dokumen telaah untuk game Tauhid dan kisah, keduanya dari naskah yang sama: node src/kisah.mjs
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {semuaUjaran,urai} from '../web/jalur/kisah-langkah.mjs'
import {jenisTauhid,temaTauhid,tauhid} from '../web/jalur/tauhid-isi.mjs'
import {alamatRiwayat,namaRiwayat,rujukanTauhid} from '../web/jalur/tauhid-dalil.mjs'
import {riwayat,terjemah} from '../web/jalur/tauhid-nas.mjs'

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
export function dokumen(){
  const isi=[`# Naskah Tauhid untuk ditelaah

Dibuat dari naskah aplikasi dengan \`node src/kisah.mjs\`. Jangan disunting langsung; ubah [naskahnya](../web/jalur/tauhid-naskah.mjs), lalu jalankan lagi.

Isinya tujuh tema. Tiap tema punya satu game, satu kisah nabi dan satu kisah sahabat. Guru hanya bercerita. Tidak ada suara tokoh untuk nabi atau sahabat, dan mereka tidak digambarkan. Semua isi masih menunggu telaah ustaz.

Mohon periksa pilihan dalil, ringkasan kisah, bahasa untuk anak, serta jawaban yang ditandai benar.
`]
  for(const g of temaTauhid.keys()){
    isi.push(`## ${g?'Kelas '+g:'PAUD / TK'} · ${temaTauhid[g][0]}\n\n${temaTauhid[g][1]}\n`)
    for(const j in jenisTauhid){
      const id=j+g,t=tauhid[id],[ayat,hadis=[]]=rujukanTauhid[id],b=[]
      isi.push(`### ${id} · ${t.title}\n\n${jenisTauhid[j]}. ${t.goal}\n`)
      const kata=(u,awal='')=>b.push(`${awal}**${oleh[u.role]}:** ${u.text}`)
      for(const l of urai(id).langkah){
        if(l.jenis==='babak')b.push(`\n**${l.judul}**\n`)
        else if(l.jenis==='kata')kata(l.baris,'- ')
        else if(l.jenis==='susun')b.push(`- *Anak menyusun:* ${l.potong.join(' ')}`)
        else if(l.jenis==='pilih'){kata(l.tanya,'- *Pertanyaan.* ');for(const p of l.pilihan)b.push(`  - ${p.benar?'Benar':'Keliru'}: ${p.jawab.text} → ${p.umpan.text}`)}
        else if(l.jenis==='pilah'){b.push(`- *Anak memilah ke:* ${l.zona.map(z=>z.nama.text).join(', ')}`);for(const x of l.barang)b.push(`  - ${x.kata.text} ${l.zona.map(z=>`[${z.nama.text}: ${x.zona[z.kode].ya?'benar':'keliru'}] ${x.zona[z.kode].umpan.text}`).join(' ')}`)}
        else if(l.ajakan)b.push(`- *Anak bermain:* ${l.ajakan.text}`)
      }
      isi.push(b.join('\n')+'\n')
      isi.push(`**Tanda.** ${t.pesan} ${t.tanya}\n\n**Di rumah.** ${t.home}\n`)
      isi.push('**Dalil**\n\n'+ayat.map(a=>{
        const [x,y=x]=a.ayat.split('–').map(Number),r=[]
        for(let i=x;i<=y;i++)r.push(terjemah[a.nomorSurah+':'+i])
        return `- [QS ${a.surah} ${a.nomorSurah}:${a.ayat}](https://quranenc.com/id/browse/indonesian_affairs/${a.nomorSurah}/${x}) ${r.join(' ')}`
      }).concat(hadis.map(k=>{const r=riwayat[k];return `- [${namaRiwayat(k)}](${alamatRiwayat(r)}), dari ${r.perawi}, ${r.derajat}. ${r.arti?'Terjemahan HadeethEnc':'Ringkasan'}: ${r.arti||r.inti}`})).join('\n')+'\n')
    }
  }
  return isi.join('\n')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const akar=new URL('../',import.meta.url),{baris,...kepala}=daftarSuara()
  writeFileSync(new URL('audio/tauhid.json',akar),JSON.stringify(kepala).slice(0,-1)+',"baris":[\n'+baris.map(b=>JSON.stringify(b)).join(',\n')+'\n]}\n')
  writeFileSync(new URL('docs/kisah-tauhid.md',akar),dokumen())
  console.log(kepala)
}
