// Soal dan ujaran game Ruang & Bentuk (R) dan IPA lanjutan (L). Rekaman: web/assets/voices/karya-<kode>.mp3.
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
export const siapkan=(id,{kata,...s})=>({...s,baris:Object.fromEntries(Object.entries(kata).map(([k,t])=>[k,ujaran(id+'-'+k,t)]))})
export const ambilSoal=async id=>siapkan(id,(await paket[id[0]]()).soal[id])
