// Daftar berkas per episode untuk tombol Simpan offline. Jalankan node src/paket.mjs setelah mengubah dunia atau rekaman.
import {existsSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve,dirname} from 'node:path/posix'
import {episode,muatEpisode} from '../web/petualangan/naskah.mjs'
import {tanda} from '../web/petualangan/tanda.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'
import {ayatAsma} from '../web/petualangan/tanda-ayat.mjs'
import {rekaman,sidik} from '../web/petualangan/tilawah.mjs'
import {rujukan} from '../web/jalur/tauhid-sumber.mjs'
import {voiceClips} from '../web/voice-map.mjs'

import {ids} from '../web/jalur/progres.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {bahasa,kunciKata} from '../web/jalur/bahasa-isi.mjs'
import {rujukanKarya,rujukanTauhid} from '../web/jalur/tauhid-dalil.mjs'
import {ambilSoal,barisKarya} from '../web/jalur/karya-suara.mjs'
import {barisTanda} from '../web/jalur/tauhid-suara.mjs'
import {urai} from '../web/jalur/kisah-langkah.mjs'
import {pintu} from '../web/bonus/daftar.mjs'
import {akarMeja,akarRute} from '../web/muat.mjs'
import {bunyiUntuk} from '../web/jalur/kisah-benda.mjs'

const root=new URL('../web/',import.meta.url)
const audio=file=>'/assets/tilawah/'+file+'.mp3'
function collect(files){
  // Titik masuk dinamis. Ikuti semua impor statis, termasuk mesin dan Three bersama.
  return function modul(path){
    if(files.has(path)||(!path.startsWith('/petualangan/')&&!path.startsWith('/jalur/')&&!path.startsWith('/bonus/')&&path!=='/vendor/papan-3d.mjs'))return
    files.add(path)
    const source=readFileSync(new URL(path.slice(1),root),'utf8')
    for(const [,name] of source.matchAll(/^\s*(?:import|export)\b[^;'"()]*?['"](\.{1,2}\/[^'"]+\.mjs)['"]/gm)){
      modul(resolve(dirname(path),name))
    }
  }
}

function summary(files){
  let bytes=0
  for(const path of files)bytes+=statSync(new URL(path.slice(1),root)).size
  return {bytes,files:[...files].sort()}
}

export async function paketJalur(id){
  if(!ids.includes(id))throw Error('Kode tidak dikenal')
  const type={F:'final',S:'lab',T:'bengkel',B:'bahasa',R:'karya',L:'karya',X:'coba',Y:'coba'}[id[0]]||'kisah',penuh=['bahasa','kisah','karya','coba'].includes(type)
  const files=new Set(['/assets/naskh.woff2',penuh?'/bonus/bonus.css':'/jalur/'+(type==='bengkel'?'tauhid':type)+'.css'])
  const modul=collect(files)
  modul('/jalur/'+type+'.mjs')
  if(type==='final')modul('/jalur/final-dunia.mjs')
  else if(penuh)for(const m of ['bonus','dunia'])modul('/bonus/'+m+'.mjs')
  else{
    files.add('/jalur/panggung.css')
    for(const m of ['panggung','alat-ipa',...(type==='bengkel'?['alat-bengkel']:[])])modul('/jalur/'+m+'.mjs')
  }
  if(type==='bahasa')for(const n of ['gandeng','kereta','plup','taruh'])files.add('/assets/voices/sfx-'+n+'.mp3')
  if(type==='kisah'){
    const {langkah,ucapan}=urai(id)
    for(const n of new Set(['plup','taruh','klik','balok','pegas',...(langkah.some(l=>l.apa==='hujan')?['hujan']:[]),...langkah.filter(l=>l.jenis==='tambah'||l.jenis==='pilah').flatMap(l=>l.benda?[l.benda]:l.barang.map(b=>b.benda)).map(bunyiUntuk)]))files.add('/assets/voices/sfx-'+n+'.mp3')
    for(const {clip} of [...ucapan,barisTanda(id+'-pesan'),barisTanda(id+'-tanya')])if(clip)files.add('/assets/'+clip+'.mp3')
  }
  if(type==='karya'){
    modul('/jalur/karya/'+id.toLowerCase()+'.mjs');modul('/jalur/karya-soal-'+(id[0]==='L'?'ipa':'ruang')+'.mjs')
    for(const f of [...files].filter(f=>/^\/jalur\/(karya|robot)/.test(f)))for(const [,isi] of readFileSync(new URL(f.slice(1),root),'utf8').matchAll(/bunyi\.main\(([^)]*)/g))for(const [,n] of isi.matchAll(/'([a-z]+)'/g))files.add('/assets/voices/sfx-'+n+'.mp3')
    for(const {clip} of [...Object.values((await ambilSoal(id)).baris),barisKarya(id+'-pesan'),barisKarya(id+'-tanya')])if(clip)files.add('/assets/'+clip+'.mp3')
  }
  if(type==='coba'){
    files.add('/jalur/coba.css');modul('/jalur/coba-naskah.mjs');modul('/jalur/coba/'+id.toLowerCase()+'.mjs')
    if(files.has('/jalur/coba/planet.mjs'))files.add('/assets/bumi-darat.webp')
    for(const f of [...files].filter(f=>/^\/jalur\/coba.*\.mjs$/.test(f))){
      const s=readFileSync(new URL(f.slice(1),root),'utf8')
      for(const [,isi] of [...s.matchAll(/(?:bunyi\.main|P\.main|P\.dengung)\(([^)]*)/g),...s.matchAll(/bunyi:\[([^\]]*)/g)])for(const [,n] of isi.matchAll(/'([a-z]+)'/g))if(existsSync(new URL('assets/voices/sfx-'+n+'.mp3',root)))files.add('/assets/voices/sfx-'+n+'.mp3')
    }
    for(const {clip} of [...Object.values((await ambilSoal(id)).baris),barisKarya(id+'-pesan'),barisKarya(id+'-tanya')])if(clip)files.add('/assets/'+clip+'.mp3')
  }
  files.add('/jalur/potret/'+id+'.webp')
  for(const a of (rujukanKarya[id]||rujukanKarya[id[0]]||rujukanTauhid[id]||rujukan[id.slice(0,2)])[0])files.add(audio(rekaman(a).file))
  const kataB=new Set(type==='bahasa'&&id[3]==='K'?bahasa[id].babak.flatMap(b=>b[0].map(t=>kunciKata(id,t))):[])
  // Keempat meja satu kelas berbagi percakapan, catatan dan penutup.
  for(const [key,{clip}] of Object.entries(lines)){
    const code=key.slice(0,2)
    if(code===id.slice(0,2)||code==='UI'||(type==='bahasa'&&(kataB.has(key)||/^B[TU]-/.test(key)||(id[1]>2?/^en-B[KD]-/:/^B[KD]-/).test(key)))||(type==='final'&&code==='PS'))files.add('/assets/'+clip+'.mp3')
  }
  return summary(files)
}
export async function paket(id){
  const {musim,alur}=await muatEpisode(id)
  const dasar='/petualangan/',folder=dasar+'musim'+musim+'/',nama=id.toLowerCase()+'.mjs'
  const files=new Set([dasar+'petualangan.css','/assets/naskh.woff2'])
  const t=tanda[id]
  files.add(audio(rekaman(t.ayat).file))
  if(t.asma)files.add(audio(rekaman(ayatAsma(t.asma)).file))
  const modul=collect(files)
  for(const m of ['main','mesin/dunia','mesin/tokoh','tanda','cerita'])modul(dasar+m+'.mjs')
  for(const m of [nama,'dunia.mjs','dunia/'+nama])modul(folder+m)
  function rekam(peran,teks){
    if(!teks)return
    const clips=voiceClips(peran,teks)
    if(!clips.length)throw Error(id+' belum memiliki rekaman untuk '+peran+' – '+teks)
    for(const clip of clips)if(clip.startsWith('voices/'))files.add('/assets/'+clip+'.mp3')
  }
  for(const kata of ucapanTanda(tanda[id]))rekam('guru',kata)
  for(const l of alur){
    for(const k of [...(Array.isArray(l.kata)?l.kata:[]),...(l.buka||[]),...(l.tutup||[])])rekam(k.oleh,k.kata)
    if(l.jenis==='jelajah')rekam('guru',l.kata)
    if(l.jenis!=='coba')continue
    rekam('guru',l.tugas)
    const q=l.soal
    function catat(s){
      if(!q.beres(s))for(const teks of q.petunjuk(s))rekam('kila',teks)
    }
    // Semua tindakan awal dan setiap langkah rute solusi untuk tiap variasi angka.
    for(let v=0;v<q.varian;v++){
      let s=q.awal(v)
      for(const a of q.mungkin(s)){
        const h=q.aksi(s,a)
        if(!h.state)continue
        rekam('guru',q.umpan(h.state,h.kejadian||[])?.kata)
        catat(h.state)
      }
      for(let n=0;!q.beres(s);n++){
        if(n>500)throw Error(id)
        catat(s)
        const h=q.aksi(s,q.langkah(s))
        rekam('guru',q.umpan(h.state,h.kejadian||[])?.kata)
        s=h.state
      }
    }
  }
  return summary(files)
}
/** Graf impor statis untuk bilah muat: berkas -> [bobot, nomor impornya]. Bobot kira-kira KB terkompres ditambah ongkos satu permintaan. */
export function daftarMuat(){
  const graf=new Map(),berat=f=>statSync(new URL(f.slice(1),root)).size
  const modul=f=>{
    if(graf.has(f))return
    const impor=[...readFileSync(new URL(f.slice(1),root),'utf8').matchAll(/^\s*(?:import|export)\b[^;'"()]*?['"](\.{1,2}\/[^'"]+\.mjs)['"]/gm)].map(([,n])=>resolve(dirname(f),n))
    // Berkas daftar ini ikut terdaftar, jadi bobotnya tetap supaya tidak bergantung pada dirinya sendiri.
    graf.set(f,[f==='/muat-daftar.mjs'?6:4+Math.round(berat(f)/4096),impor])
    impor.forEach(modul)
  }
  modul('/app.mjs')
  const awal=[...graf.keys()]
  for(const a of ['peta/0','halaman','pulau/0/1','arena/0',...pintu.map(id=>(id[0]==='C'&&/\d/.test(id)?'cerita/':'bonus/')+id),...ids.map(id=>'jelajah/'+id),...Object.keys(episode).map((_,i)=>`petualangan/${Math.floor(i/6)}/${i%6+1}`)]){
    for(const f of akarRute('/'+a))if(f.endsWith('.mjs'))modul(f)
  }
  for(const f of ['/neraca.mjs','/dua.mjs',...akarMeja('T'),...akarMeja()])modul(f)
  for(const f of ['/buku.json','/percobaan.json','/peta/peta.css','/bonus/bonus.css','/petualangan/petualangan.css'])graf.set(f,[4+Math.round(berat(f)/4096),[]])
  for(const f of ['/assets/peta.webp','/assets/peta-tegak.webp'])graf.set(f,[4+Math.round(berat(f)/1024),[]])
  const nomor=new Map([...graf.keys()].map((f,i)=>[f,i]))
  return {berkas:Object.fromEntries([...graf].map(([f,[b,i]])=>[f,i.length?[b,i.map(n=>nomor.get(n))]:[b]])),awal}
}
/** Baris <head> yang meminta semua modul layar pertama sekaligus. */
export const tautanMuat=awal=>awal.map(f=>`<link rel="modulepreload" href="${f}">`).join('\n')

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const muat=daftarMuat(),laman=new URL('index.html',root)
  writeFileSync(new URL('muat-daftar.mjs',root),'// Ditulis oleh node src/paket.mjs. Berkas -> [bobot, nomor impornya].\nconst berkas='+JSON.stringify(muat.berkas)+'\nexport {berkas}\n')
  writeFileSync(laman,readFileSync(laman,'utf8').replace(/(<!-- muat: .*? -->)[^]*?(<!-- \/muat -->)/,(_,a,b)=>a+'\n'+tautanMuat(muat.awal)+'\n<link rel="preload" href="/buku.json" as="fetch" crossorigin>\n'+b))
  const semua=summary(Object.keys(sidik).map(audio))
  const integrity=Object.fromEntries(Object.entries(sidik).map(([file,hex])=>[audio(file),'sha256-'+Buffer.from(hex,'hex').toString('base64')]))
  writeFileSync(new URL('petualangan/tilawah.json',root),JSON.stringify({Y89:semua,integrity})+'\n')
  const jalur=Object.fromEntries(await Promise.all(ids.map(async id=>[id,await paketJalur(id)])))
  writeFileSync(new URL('jalur/paket.json',root),JSON.stringify(jalur)+'\n')
  const daftar={}
  for(const id in episode)daftar[id]=await paket(id)
  writeFileSync(new URL('petualangan/paket.json',root),JSON.stringify(daftar)+'\n')
}
