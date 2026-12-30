// Daftar berkas per episode untuk tombol Simpan offline. Jalankan node src/paket.mjs setelah mengubah dunia atau rekaman.
import {readFileSync,statSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve,dirname} from 'node:path/posix'
import {episode,muatEpisode} from '../web/petualangan/naskah.mjs'
import {tanda} from '../web/petualangan/tanda.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'
import {voiceClips} from '../web/voice-map.mjs'

const root=new URL('../web/',import.meta.url)
export async function paket(id){
  const {musim,alur}=await muatEpisode(id)
  const dasar='/petualangan/',folder=dasar+'musim'+musim+'/',nama=id.toLowerCase()+'.mjs'
  const files=new Set([dasar+'petualangan.css','/assets/naskh.woff2'])
  // Titik masuk dinamis. Ikuti semua impor statis, termasuk mesin dan Three bersama.
  function modul(path){
    if(files.has(path)||(!path.startsWith(dasar)&&path!=='/vendor/papan-3d.mjs'))return
    files.add(path)
    const source=readFileSync(new URL(path.slice(1),root),'utf8')
    for(const [,name] of source.matchAll(/^\s*(?:import|export)\b[^;'"()]*?['"](\.{1,2}\/[^'"]+\.mjs)['"]/gm)){
      modul(resolve(dirname(path),name))
    }
  }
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
  let bytes=0
  for(const path of files)bytes+=statSync(new URL(path.slice(1),root)).size
  return {bytes,files:[...files].sort()}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const daftar={}
  for(const id in episode)daftar[id]=await paket(id)
  writeFileSync(new URL('petualangan/paket.json',root),JSON.stringify(daftar)+'\n')
}
