// Buat salinan telaah lokal. Tidak menulis ke aplikasi, GitHub atau layanan suara.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {tanda,tandaMain,bismillah,doa,sumber} from '../web/petualangan/tanda.mjs'
import {ayat,ayatAsma} from '../web/petualangan/tanda-ayat.mjs'
import {rekaman} from '../web/petualangan/tilawah.mjs'
import {ucapanTanda,amatiHtml,catatanSafar} from '../web/petualangan/kartu.mjs'
import {voiceClips} from '../web/voice-map.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {hadis,pelajaran,rujukan,suaraTanda,panel} from '../web/jalur/tauhid-sumber.mjs'
import {jenisTauhid,tauhid} from '../web/jalur/tauhid-isi.mjs'
import {barisTanda} from '../web/jalur/tauhid-suara.mjs'
import {namaRiwayat,rujukanKarya,rujukanTauhid} from '../web/jalur/tauhid-dalil.mjs'
import {jenisKarya,karya} from '../web/jalur/karya-isi.mjs'
import {barisKarya} from '../web/jalur/karya-suara.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {units} from '../web/jalur/lab-data.mjs'
import {bahasa} from '../web/jalur/bahasa-isi.mjs'
import {catatan,nomorKitab,tambahan} from './telaah-catatan.mjs'

const file=name=>new URL('../'+name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8')
const audio=name=>JSON.parse(read('audio/'+name+'.json'))
const hash=value=>createHash('sha256').update(value).digest('hex')
const pengisi={guru:'Lunetta',kila:'Aiko',tera:'Fikry',lipat:'Ego'}
const hashXML='8c5aeae20363a98f6963720d29fce040ca8b56a8e75f8b564c257fce7f6d0417'
const rujuk=a=>a.nomorSurah+':'+a.ayat
// Baca keterangan yang benar-benar tampil, termasuk catatan model di E16/E33.
const teks=html=>html.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()

// Pencocokan khusus format XML Tanzil Uthmani 1.1 dengan sidik yang telah dicatat.
export function verifikasiXML(bytes,entri){
  if(hash(bytes)!==hashXML)throw Error('Versi XML berbeda dari sumber yang diperiksa')
  const asli=new Map()
  for(const [,s,isi] of bytes.toString().matchAll(/<sura index="(\d+)"[^>]*>([\s\S]*?)<\/sura>/g)){
    for(const [,n,teks] of isi.matchAll(/<aya index="(\d+)" text="([^"]+)"/g))asli.set(s+':'+n,teks)
  }
  if(asli.size!==6236)throw Error('XML tidak lengkap')
  const unik=new Set()
  for(const {ayat} of entri)for(const a of ayat){
    const [awal,akhir=awal]=a.ayat.split('–').map(Number)
    if(a.arab.length!==akhir-awal+1)throw Error('Rentang ayat terpotong '+rujuk(a))
    for(const [i,teks] of a.arab.entries()){
      const key=a.nomorSurah+':'+(awal+i)
      if(asli.get(key)!==teks)throw Error('Nas berbeda dari XML '+key)
      unik.add(key)
    }
  }
  return unik.size
}

function daftarKlip(){
  const {packs,withdrawn}=audio('voices'),{takes}=audio('jalur'),bonus=audio('bonus').takes
  const guru=takes.find(t=>t.role==='guru').voice_id
  const lama=new Set(audio('sources').filter(t=>t.voice_id===guru).flatMap(t=>t.lines))
  const sumber=new Map()
  for(const p of packs)for(const [id,dari,durasi] of p.clips)if(lama.has(id)){
    sumber.set(id,{master:p.name,dari,sampai:dari+durasi,peran:'guru'})
  }
  for(const t of takes)for(const [id,dari,sampai] of t.cuts){
    sumber.set('jalur-'+id,{master:t.file,dari,sampai,peran:t.role})
  }
  for(const t of bonus)for(const [id,dari,sampai] of t.cuts)if(id.startsWith('jalur-'))sumber.set(id,{master:t.file,dari,sampai,peran:t.role})
  for(const t of audio('tauhid-rekaman').takes)for(const [id,dari,sampai] of t.cuts)sumber.set('tauhid-'+id,{master:t.file,dari,sampai,peran:t.role})
  for(const t of audio('karya').takes)for(const [id,dari,sampai] of t.cuts)sumber.set('karya-'+id,{master:t.file,dari,sampai,peran:t.role})
  const berkas={}
  const {surahs,...asal}=audio('tilawah')
  const bacaan=a=>{
    const {file:id,surah,awal,akhir}=rekaman(a)
    const sura=surahs[surah]
    const potong=sura.clips.find(k=>k.file===id)
    if(!potong||potong.first!==awal||potong.last!==akhir)throw Error('Batas audio berbeda '+id)
    if(!berkas[id]){
      const data=readFileSync(file('web/assets/tilawah/'+id+'.mp3'))
      if(hash(data)!==potong.sha256)throw Error('Rekaman ayat berubah '+id)
      berkas[id]=data.toString('base64')
    }
    const teks=ayat(a.surah,surah,awal===akhir?String(awal):awal+'–'+akhir)
    return {id,asal,sumber:sura.source,master:sura.sha256,sidik:potong.sha256,dari:potong.startMs,sampai:potong.endMs,teks}
  }
  function klip(id,peran,teks,ditarik=false){
    const info=sumber.get(id)
    if(!info||peran!==info.peran||!pengisi[peran]||info.sampai<=info.dari)throw Error('Klip tidak cocok '+id)
    const path=file('web/assets/voices/'+id+'.mp3')
    if(withdrawn.includes(id)!==ditarik||existsSync(path)===ditarik)throw Error('Status klip tidak cocok '+id)
    const meta={id,...info,pembaca:pengisi[peran],bahasa:'id-ID'}
    if(ditarik)return meta
    const data=readFileSync(path)
    berkas[id]=data.toString('base64')
    return {...meta,teks,sidik:hash(data)}
  }
  return {berkas,klip,bacaan}
}

// Setiap perubahan teks, pilihan sumber, potongan atau isi audio membatalkan hasil lama.
export function sidik({versi,...isi}){
  return hash(JSON.stringify([sumber,hashXML,isi]))
}
export function inventaris(){
  const {berkas,klip,bacaan}=daftarKlip()
  const entri=[]
  const tambah=(id,kelompok,judul,data)=>{
    const baris={id,kelompok,judul,ayat:[],audio:[],...data,
      fokus:catatan[id]||catatan[id.slice(0,2)]||catatan[id[0]],tambahan:tambahan[id]}
    baris.tilawah=baris.ayat.map(bacaan)
    if(!baris.fokus||!judul)throw Error('Panduan belum tersedia '+id)
    entri.push({...baris,versi:sidik(baris)})
  }
  for(const [id,t] of Object.entries({...tanda,...tandaMain})){
    const episode=!!tanda[id]
    const audio=ucapanTanda(t).map((teks,i)=>{
      const keys=voiceClips('guru',teks)
      const harap=episode?id+'-tanda-'+(i+1):'vo-'+(480+3*Object.keys(tandaMain).indexOf(id)+i)
      if(keys.length!==1||keys[0]!=='voices/'+harap)throw Error('Cocokkan ulang narasi '+id)
      return klip(harap,'guru',teks)
    })
    const ditarik=klip(episode?id+'-tanda-3':'vo-'+(482+3*Object.keys(tandaMain).indexOf(id)),'guru',null,true)
    const ayat=[t.ayat]
    if(t.asma&&t.asma.rujukan!==rujuk(t.ayat))ayat.push(ayatAsma(t.asma))
    const pendamping=id==='E42'?teks(catatanSafar):amatiHtml(id,t).match(/<small>(.*?)<\/small>/)?.[1]
    tambah(id,episode?'Episode':'Main bebas',t.judul,{ayat,asma:t.asma,audio,ditarik,pendamping})
  }
  tambah('bismillah','Doa','Basmalah',{ayat:[bismillah]})
  tambah('doa.safar','Doa','Ayat tentang perjalanan',{ayat:[doa.safar],pendamping:teks(catatanSafar)})
  for(const id of ids){
    // Naskah lengkap kisah ada di docs/kisah-tauhid.md.
    if(tauhid[id]){
      const t=tauhid[id],[ayat,riwayat=[]]=rujukanTauhid[id]
      const audio=['pesan','tanya'].map(k=>barisTanda(id+'-'+k)).filter(b=>b.clip).map(({clip,role,text})=>klip(clip.replace(/^voices\//,''),role,text))
      tambah(id,jenisTauhid[id[0]],t.title,{ayat,audio,pendamping:[t.pesan,t.tanya,t.home,riwayat.length&&'Riwayat: '+riwayat.map(namaRiwayat).join(', ')+'.'].filter(Boolean).join(' ')})
      continue
    }
    if(karya[id]){
      const t=karya[id],[ayat,riwayat=[]]=rujukanKarya[id]||rujukanKarya[id[0]]
      const audio=['pesan','tanya'].map(k=>barisKarya(id+'-'+k)).filter(b=>b.clip).map(({clip,role,text})=>klip(clip.replace(/^voices\//,''),role,text))
      tambah(id,jenisKarya[id[0]],t.title,{ayat,audio,pendamping:[t.pesan,t.tanya,t.home,riwayat.length&&'Riwayat: '+riwayat.map(namaRiwayat).join(', ')+'.'].filter(Boolean).join(' ')})
      continue
    }
    const [ayat,refs=[]]=rujukan[id.slice(0,2)]
    const audio=suaraTanda(id).map(k=>{
      const {clip,role,text}=lines[k]
      return klip(clip.replace(/^voices\//,''),role,text)
    })
    const hadits=refs.map(k=>({key:k,data:hadis[k],nomor:nomorKitab[k]}))
    const info=pelajaran[id]||units[id]||bahasa[id]
    const pendamping=Array.from(panel(id).split('<details>')[0].matchAll(/<p>(.*?)<\/p>/g),m=>teks(m[1])).join(' ')
    if(!pendamping)throw Error('Keterangan pendamping tidak ditemukan '+id)
    tambah(id,pelajaran[id]?'Bengkel Kila':bahasa[id]?'Bahasa':'IPA',info?.title||'Akhir kelas '+id[1],
      {ayat,hadits,audio,amati:audio.length===2?info.effect:undefined,pendamping})
  }
  for(const [key,data] of Object.entries(hadis)){
    const dipakai=entri.filter(e=>e.hadits?.some(h=>h.key===key)).map(e=>e.id)
    tambah(key,'Hadis',data[5],{hadits:[{key,data,nomor:nomorKitab[key]}],dipakai})
  }
  return {entri,berkas,sumber,hashXML}
}

export function halaman(data){
  const lisensi=read('web/petualangan/tanda-ayat.mjs').split('*/')[0].slice(2)
  const font=readFileSync(file('web/assets/naskh.woff2')).toString('base64')
  return read('qa/telaah.html').replace('<!--LISENSI-->',()=>'<!--'+lisensi+'-->')
    .replace('/*NASKH*/',font).replace('/*OFL*/',()=>'/*'+read('web/assets/OFL.txt')+'*/')
    .replace('/*PAKET*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=inventaris()
  if(process.argv[2]){
    data.jumlah=verifikasiXML(readFileSync(process.argv[2]),data.entri)
    data.denganPengiring=verifikasiXML(readFileSync(process.argv[2]),data.entri.map(e=>({ayat:e.tilawah.map(k=>k.teks)})))
    console.log(data.jumlah,'ayat utama dan',data.denganPengiring,'termasuk pengiring sama persis dengan XML Tanzil Uthmani 1.1')
  }
  mkdirSync(file('test-results/'),{recursive:true})
  writeFileSync(file('test-results/telaah.html'),halaman(data))
  console.log(data.entri.length,'entri dan',Object.keys(data.berkas).length,'klip di test-results/telaah.html')
}
