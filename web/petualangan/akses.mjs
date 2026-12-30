// Satu fungsi untuk semua pintu masuk episode. Peta, akhir Lembar 10, tautan langsung dan tombol
// mundur browser bertanya ke sini, jadi jawabannya selalu sama. Tanpa DOM dan tanpa jam.
import {idEpisode} from './naskah.mjs'
import {ambang,lembarBab,nilaiBab} from './nilai.mjs'

export const tautanEpisode=(musim,bab)=>`#/petualangan/${musim}/${bab}`

/** Hal terdekat yang perlu dikerjakan anak sebelum episode ini terbuka, atau null kalau sudah terbuka. */
function halangan(c,musim,bab,nilai){
  const jejak=c.simpanan?.episode(idEpisode(musim,bab))
  if(bab===1||jejak?.dibuka||jejak?.tamat)return null
  if(!nilai){
    const lembar=lembarBab(c.buku,musim,bab)
    if(!lembar)return {bab}
    nilai=nilaiBab(lembar,c.catatan)
  }
  const kerjakan=(alasan,id)=>({alasan,bab,lembar:c.buku.worksheets[id]})
  if(!nilai.lengkap){
    const selesai=nilai.rincian.length-nilai.kurang.length,id=nilai.kurang[0]
    if(c.catatan?.[id]?.score!==undefined)
      return kerjakan(`Periksa jawaban di akhir Lembar ${c.buku.worksheets[id].sheet}.`,id)
    return kerjakan(selesai?`${selesai} dari 10 lembar selesai. Ayo lanjutkan lembar ${c.buku.worksheets[id].sheet}.`:
      'Selesaikan 10 lembar bab ini dulu. Ayo mulai dari lembar 1.',id)
  }
  if(!nilai.lulus){
    const rendah=nilai.rincian.reduce((a,b)=>b.benar*a.total<a.benar*b.total?b:a)
    return kerjakan(`Nilaimu ${nilai.teks}. Ayo coba lagi sampai ${ambang}.`,rendah.id)
  }
  if(c.simpanan?.episode(idEpisode(musim,bab-1))?.tamat)return null
  // Episode sebelumnya bisa jadi masih terkunci juga. Tunjukkan langsung hal pertama yang menahannya.
  return {bab:bab-1,...halangan(c,musim,bab-1),alasan:'Selesaikan perjalanan sebelumnya dulu.'}
}

/**
 * Boleh atau tidaknya sebuah episode dimainkan, dengan alasan dan satu tindakan berikutnya.
 *
 * - `buku`: isi web/buku.json. `catatan`: `sheets` dari `arkana.ja1.progress.v1`.
 * - `simpanan`: hasil `bukaSimpanan`. `kunciPendamping`: kalau tidak diisi, dibaca dari `simpanan`.
 * - `ke` dan `tombol` selalu bisa langsung dipasang di layar: masuk ke episode, atau hal yang membukanya.
 *
 * Bab 1 tiap jenjang selalu terbuka. Bab 2–6 perlu sepuluh lembar selesai dengan rata-rata 80 dan
 * episode sebelumnya di jenjang yang sama tamat. Kelas lain tidak pernah menjadi syarat. Sekali terbuka,
 * episode tetap terbuka walau lembarnya dikerjakan ulang.
 */
export function aksesEpisode({buku,catatan,simpanan,kunciPendamping=simpanan?.kunci},musim,bab){
  const lembar=lembarBab(buku,musim,bab)
  if(!lembar)return {status:'terkunci',boleh:false,alasan:'Episode ini belum ada.',ke:'#/',tombol:'Peta belajar',nilai:null}
  const nilai=nilaiBab(lembar,catatan),tahan=halangan({buku,catatan,simpanan},musim,bab,nilai)
  if(tahan&&!kunciPendamping)return {
    status:'terkunci',boleh:false,alasan:tahan.alasan,nilai,
    ke:tahan.lembar?'#/latihan/'+tahan.lembar.id:tautanEpisode(musim,tahan.bab),
    tombol:!tahan.lembar?`Main Bab ${tahan.bab}`:
      tahan.bab===bab?`Buka Lembar ${tahan.lembar.sheet}`:`Bab ${tahan.bab} · Lembar ${tahan.lembar.sheet}`
  }
  const {tamat,titik}=simpanan?.episode(idEpisode(musim,bab))||{}
  // Kalimat pertama pembuka belum punya bagian yang dapat dilanjutkan.
  const berjalan=titik?.langkah>0||titik?.dialog?.n>0
  const [status,alasan,tombol]=tamat?['tamat','Alhamdulillah, perjalanan ini sudah selesai.',berjalan?'Lanjutkan':'Main lagi']:
    berjalan?['berjalan','Perjalananmu masih menunggu.','Lanjutkan']:
    ['siap',tahan?'Dibuka dengan kunci pendamping.':bab>1&&nilai.lulus?'Alhamdulillah, nilai babmu cukup.':'Siap berangkat! Bismillah.','Mulai petualangan']
  return {status,boleh:true,alasan,nilai,ke:tautanEpisode(musim,bab),tombol}
}
