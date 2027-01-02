// Soal dan ujaran game Ruang & Bentuk (R), IPA lanjutan (L) dan Lab Kila (X, Y). Rekaman: web/assets/voices/karya-<kode>.mp3.
import {karya} from './karya-isi.mjs'

const paket={R:()=>import('./karya-soal-ruang.mjs'),L:()=>import('./karya-soal-ipa.mjs')}
const peran={K:'kila',T:'tera',L:'lipat',G:'guru'}
/** Paket yang suaranya sudah direkam. Selain itu kalimatnya tampil sebagai teks dengan waktu membaca. */
const terekam=new Set(['R','L'])
/** Kode yang kalimatnya berubah dan belum direkam ulang. */
const belum=new Set([])
export const ujaran=(kode,teks)=>({kode,role:peran[teks[0]],text:teks.slice(2),...(terekam.has(kode[0])&&!belum.has(kode)?{clip:'voices/karya-'+kode}:{})})
/** Suara halaman Tanda: pesan utama, lalu pertanyaannya. */
export const barisKarya=k=>{const [id,apa]=k.split('-'),t=karya[id];return t&&['pesan','tanya'].includes(apa)?ujaran(k,(apa==='pesan'?'T ':'K ')+t[apa]):null}
/** Naskah lab menjadi kata berkode: m1-tebak, m1-tugas, m1-jelas, lalu kayu-1 dan kayu-2 untuk tiap benda. */
const urai=({benda,misi},umum)=>({benda,misi,kata:{...umum,
  ...Object.fromEntries(misi.flatMap((m,i)=>['tebak','tugas','jelas'].filter(k=>m[k]).map(k=>['m'+(i+1)+'-'+k,m[k]]))),
  ...Object.fromEntries(Object.entries(benda).flatMap(([k,[,a,b]])=>[[k+'-1',a],[k+'-2',b]]))}})
/** Kalimat bersama semua lab direkam sekali dengan kode X-…  */
const kodeLab=(id,k,umum)=>(k in umum?'X':id)+'-'+k
export const siapkanLab=(id,n,umum)=>{const s=urai(n,umum);return {benda:s.benda,misi:s.misi,baris:Object.fromEntries(Object.entries(s.kata).map(([k,t])=>[k,ujaran(kodeLab(id,k,umum),t)]))}}
export const siapkan=(id,{kata,...s})=>({...s,baris:Object.fromEntries(Object.entries(kata).map(([k,t])=>[k,ujaran(id+'-'+k,t)]))})
export const ambilSoal=async id=>{
  if('XY'.includes(id[0])){const {naskah,umum}=await import('./coba-naskah.mjs');return siapkanLab(id,naskah[id],umum)}
  return siapkan(id,(await paket[id[0]]()).soal[id])
}
