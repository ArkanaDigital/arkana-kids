// Kode ujaran Tauhid yang sudah direkam. Yang belum ada di sini tampil sebagai teks saja, dengan waktu membaca.
// Buat rekamannya dari audio/tauhid.json, taruh di web/assets/voices/tauhid-<kode>.mp3, lalu tulis kodenya di sini.
import {tauhid} from './tauhid-isi.mjs'

export const terekam=new Set([])
export const ujaran=(kode,role,text)=>({kode,role,text,...(terekam.has(kode)?{clip:'voices/tauhid-'+kode}:{})})
/** Suara halaman Tanda: pesan utama, lalu pertanyaannya. */
export const barisTanda=k=>{const [id,apa]=k.split('-'),t=tauhid[id];return t&&['pesan','tanya'].includes(apa)?ujaran(k,'guru',t[apa]):null}
