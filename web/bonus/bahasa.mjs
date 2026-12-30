// Bahasa ucapan untuk bonus dan cerita. Satu pilihan untuk semuanya, tersimpan di perangkat.
import {infoMainan} from './daftar.mjs'
import {ucap} from './ucap.mjs'
import {tekaInggris,ucapInggris} from './ucap-en.mjs'

let bahasa='id'
try{if(localStorage.getItem('arkana.cerita.bahasa')==='en')bahasa='en'}catch{}
export const inggrisKah=()=>bahasa==='en'
export function pilihBahasa(b){bahasa=b==='en'?'en':'id';try{localStorage.setItem('arkana.cerita.bahasa',bahasa)}catch{}}
export const ucapan=k=>inggrisKah()&&ucap[k]?{role:ucap[k].role,text:ucapInggris[k],clip:'voices/bonus-en-'+k}:ucap[k]
export const teka=id=>inggrisKah()?{role:'lipat',text:tekaInggris[id],clip:'voices/teka-en-'+id}:{role:'lipat',text:infoMainan[id].teka,clip:'voices/teka-'+id}
export const kataMainan=id=>inggrisKah()?{role:'guru',text:infoMainan[id].en+'. '+infoMainan[id].kalimat,clip:'voices/mainan-en-'+id}:{role:'kila',text:infoMainan[id].kata,clip:'voices/mainan-'+id}
