// Rekaman ujaran Tauhid: web/assets/voices/tauhid-<kode>.mp3, dipotong menurut audio/tauhid-rekaman.json.
import {tauhid} from './tauhid-isi.mjs'

/** Kalimat yang persis sama memakai satu rekaman. */
const sama={'N0-25':'A0-23','A2-21':'A2-20','A2-29':'A2-28','N3-04':'N0-14','N3-14':'A0-23','A4-18':'A4-17','A4-26':'A4-25','N4-19':'A0-23'}
/** Kode yang kalimatnya berubah dan belum direkam ulang. Tampil sebagai teks saja, dengan waktu membaca. */
const belum=new Set([])
export const ujaran=(kode,role,text)=>({kode,role,text,...(belum.has(kode)?{}:{clip:'voices/tauhid-'+(sama[kode]||kode)})})
/** Suara halaman Tanda: pesan utama, lalu pertanyaannya. */
export const barisTanda=k=>{const [id,apa]=k.split('-'),t=tauhid[id];return t&&['pesan','tanya'].includes(apa)?ujaran(k,'guru',t[apa]):null}
