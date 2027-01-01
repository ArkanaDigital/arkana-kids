// Rekaman ujaran Tauhid: web/assets/voices/tauhid-<kode>.mp3, dipotong menurut audio/tauhid-rekaman.json.
import {tauhid} from './tauhid-isi.mjs'

/** Kalimat yang persis sama memakai satu rekaman. */
const sama={'N0-25':'A0-23','A2-21':'A2-20','A2-29':'A2-28','N3-04':'N0-14','N3-14':'A0-23','A4-18':'A4-17','A4-26':'A4-25','N4-19':'A0-23',
  'I0-03':'A1-07','I0-08':'A0-23','I0-27':'H0-09','I0-28':'H0-10','I0-30':'H0-12','I0-33':'H0-16','I0-35':'H0-18','I1-10':'I1-08','I1-17':'I1-12','I2-37':'I2-34','I2-39':'I2-27','I2-tanya':'I2-09','I6-25':'A0-23'}
/** Kode yang kalimatnya berubah dan belum direkam ulang. Tampil sebagai teks saja, dengan waktu membaca. */
const belum=new Set([])
export const ujaran=(kode,role,text)=>({kode,role,text,...(belum.has(kode)?{}:{clip:'voices/tauhid-'+(sama[kode]||kode)})})
/** Suara halaman Tanda: pesan utama, lalu pertanyaannya. */
export const barisTanda=k=>{const [id,apa]=k.split('-'),t=tauhid[id];return t&&['pesan','tanya'].includes(apa)?ujaran(k,'guru',t[apa]):null}
