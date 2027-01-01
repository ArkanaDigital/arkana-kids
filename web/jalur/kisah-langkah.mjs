// Ubah naskah Tauhid dan Ibadah menjadi langkah. Dipakai pemutar, uji, dokumen telaah dan daftar suara, jadi tidak menyentuh layar.
import {naskah as kisah} from './tauhid-naskah.mjs'
import {ibadah} from './ibadah-naskah.mjs'
import {barisTanda,ujaran} from './tauhid-suara.mjs'

export const naskah={...kisah,...ibadah}
const peran={G:'guru',K:'kila',T:'tera',L:'lipat'}
export const waktuKisah=['fajar','pagi','sore','malam','mendung','badai','pekat']
const simpanan=new Map()
/** {id,latar,waktu,tetap,langkah,babak:[{judul,ke}],ucapan} Setiap kalimat mendapat kode berurutan, termasuk ajakan, pilihan dan umpan baliknya. */
export function urai(id){
  if(simpanan.has(id))return simpanan.get(id)
  const teks=naskah[id]
  if(!teks)throw Error('Naskah tidak ada: '+id)
  const langkah=[],babak=[],ucapan=[],dasar={id,latar:'',waktu:'pagi'}
  let n=0,soal=null
  const ucap=(role,text)=>{const u=ujaran(id+'-'+String(++n).padStart(2,'0'),role,text);ucapan.push(u);return u}
  const kata=s=>{const m=s.match(/^([GKTL]) (.+)$/);if(!m)throw Error(id+': '+s);return ucap(peran[m[1]],m[2])}
  for(const baris of teks.split('\n')){
    const [tanda]=baris,isi=baris.slice(2),p=isi.split(' ')
    if(tanda==='=' && soal?.jenis==='pilah'){const [benda,...k]=p;soal.barang.push({benda,kata:kata(k.join(' ')),zona:{}});continue}
    if(tanda==='='||tanda==='x'){const [jawab,umpan]=isi.split(' | ');soal.pilihan.push({benar:tanda==='=',jawab:ucap('guru',jawab),umpan:kata(umpan)});continue}
    if(tanda==='.'){const [zona,ya]=p;soal.barang.at(-1).zona[zona]={ya:ya==='ya',umpan:kata(p.slice(2).join(' '))};continue}
    soal=null
    const l={}
    if('GKTL'.includes(tanda))Object.assign(l,{jenis:'kata',baris:kata(baris)})
    else if(tanda==='@'){[dasar.latar,dasar.waktu]=p;continue}
    else if(tanda==='&')Object.assign(l,{jenis:'tokoh',siapa:[...isi.trim()].map(k=>peran[k])})
    else if(tanda==='#'){babak.push({judul:isi,ke:langkah.length});Object.assign(l,{jenis:'babak',judul:isi,no:babak.length-1})}
    else if(tanda==='+'){const [benda,x,z,besar=1,putar=0]=p;Object.assign(l,{jenis:'tambah',benda,x:+x,z:+z,besar:+besar,putar:+putar})}
    else if(tanda==='-')Object.assign(l,{jenis:'hapus',benda:isi})
    else if(tanda==='*')Object.assign(l,{jenis:'gerak',benda:isi})
    else if(tanda==='!')Object.assign(l,{jenis:'tahap',benda:p[0],ke:+p[1],detik:+(p[2]||1)})
    else if(tanda==='^')Object.assign(l,{jenis:'sikap',benda:p[0],ke:p[1],detik:+(p[2]||1)})
    else if(tanda==='~')Object.assign(l,{jenis:'waktu',ke:p[0],detik:+(p[1]||2)})
    else if(tanda==='%')Object.assign(l,{jenis:'cuaca',apa:p[0],ke:+p[1],detik:+(p[2]||2)})
    else if(tanda==='>')Object.assign(l,{jenis:'jalan',siapa:peran[p[0]],x:+p[1],z:+p[2]})
    else if(tanda==='?'){
      const [perintah,...sisa]=isi.split(' | '),[jenis,...a]=perintah.split(' ')
      Object.assign(l,{jenis})
      if(jenis==='pilih'){l.tanya=ucap('guru',a.join(' '));l.pilihan=[];soal=l}
      else if(jenis==='susun')l.potong=[a.join(' '),...sisa]
      else if(jenis==='pilah'){l.zona=[a.join(' '),...sisa].map(z=>{const [kode,...t]=z.split(':');return {kode,nama:ucap('guru',t.join(':'))}});l.barang=[];soal=l}
      else{
        l.ajakan=ucap('guru',sisa[0])
        if(jenis==='urut')Object.assign(l,{urut:a[0].split(','),alat:a[1],umpan:kata(sisa[1])})
        else if(jenis==='ketuk')Object.assign(l,{benda:a[0],kali:+a[1],sasaran:a[2]})
        else if(jenis==='geser')Object.assign(l,{benda:a[0],x:+a[1],z:+a[2]})
        else if(jenis==='antar')Object.assign(l,{barang:a[0].split(','),tujuan:a[1].split(','),gaya:a[2]})
        else if(jenis==='tuju')Object.assign(l,{benda:a[0],tujuan:a[1].split(',')})
        else if(jenis==='bolak')Object.assign(l,{tujuan:[a[0],a[1]],kali:+a[2]})
        else if(jenis==='jejak'){l.titik=[];for(let i=0;i<a.length;i+=2)l.titik.push([+a[i],+a[i+1]])}
        else throw Error(id+': '+baris)
      }
    }else throw Error(id+': '+baris)
    langkah.push(l)
  }
  // Ketukan yang mengubah benda lain membagi tahapnya sama rata, misalnya kapal yang dipasang dalam dua kali kerja.
  const jumlah={}
  for(const l of langkah)if(l.sasaran)l.dari=jumlah[l.sasaran]=(jumlah[l.sasaran]||0)+1
  for(const l of langkah)if(l.sasaran){const t=jumlah[l.sasaran];l.sampai=l.dari/t;l.dari=(l.dari-1)/t}
  const hasil={...dasar,tetap:!langkah.some(l=>l.jenis==='waktu'),langkah,babak,ucapan}
  simpanan.set(id,hasil)
  return hasil
}
/** Semua kalimat yang perlu direkam, urut menurut kegiatan. */
export const semuaUjaran=()=>Object.keys(naskah).flatMap(id=>[...urai(id).ucapan,barisTanda(id+'-pesan'),barisTanda(id+'-tanya')])
