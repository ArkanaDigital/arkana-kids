// Aturan hadiah: satu kegiatan selesai = satu kado, satu kado = satu mainan dan satu kunci. Tidak ada undian.
// Jumlah kado selalu dihitung dari progres yang tersimpan, jadi yang dicatat di sini hanya apa yang sudah dibuka.
import {openRecords,ids} from '../jalur/progres.mjs'

const kunciSimpan='arkana.hadiah.v1',bulat=(n,maks)=>Number.isInteger(n)&&n>0?Math.min(n,maks):0
export const jumlahMainan=48,maksKado=jumlahMainan*3,muatHalaman=12
/** Urutan kado mengambil satu mainan dari tiap rak bergantian, supaya koleksinya cepat terasa beragam. */
export const isiKado=n=>{const i=n%jumlahMainan;return {ke:(i%6)*8+Math.floor(i/6),warna:Math.floor(n/jumlahMainan)%3}}
/** Rak penuh setelah kado ke-n dibuka? Mengembalikan nomor rak atau -1. */
export const rakPenuh=n=>n<=jumlahMainan&&n>42?(n-1)%6:-1

export function hitungKado({episode=0,kegiatan=0,lembar=0,bintang=0}={}){
  return Math.min(maksKado,1+episode+kegiatan+Math.floor(lembar/5)+Math.floor(bintang/5))
}
/** Baca semua progres dari penyimpanan perangkat. Simpanan yang rusak dianggap kosong. */
export function bacaProgres(storage){
  const baca=k=>{try{return JSON.parse(storage?.getItem(k))||{}}catch{return {}}},nilai=x=>x&&typeof x==='object'?Object.values(x):[]
  const catatan=openRecords(storage)
  return {episode:nilai(baca('arkana.ja1.adventure.v1').episode).filter(e=>e?.tamat===true).length,
    kegiatan:ids.filter(catatan.done).length,
    lembar:nilai(baca('arkana.ja1.progress.v1').sheets).filter(s=>s?.done).length,
    bintang:nilai(baca('arkana.ja1.arena.v1')).filter(s=>s?.star===true).length+nilai(baca('arkana.ja1.cubes.v1')).filter(s=>s?.earned===true).length}
}

/**
 * bukaHadiah(penyimpanan,{pintu}) -> catatan hadiah. `pintu` adalah daftar kode pintu yang ada.
 * semuaTerbuka() membaca Kunci pendamping milik orang tua.
 */
export function bukaHadiah(storage,{semuaTerbuka=()=>false,jumlahPintu=31}={}){
  let d={v:1,dibuka:0,pintu:[],main:[],letak:[],lihat:0,malam:false,kenal:[]},ingatan=false
  const muat=()=>{
    if(ingatan)return
    try{
      const p=JSON.parse(storage?.getItem(kunciSimpan))
      if(p?.v!==1)return
      const kode=x=>[...new Set((Array.isArray(x)?x:[]).filter(x=>typeof x==='string'&&/^[A-Za-z0-9]{2,12}$/.test(x)))].slice(0,99),pintu=kode(p.pintu)
      // Simpanan lama belum mencatat yang dimainkan. Pintu yang sudah dibuka dianggap sudah dimainkan.
      d={v:1,dibuka:bulat(p.dibuka,maksKado),pintu,main:p.main?kode(p.main):[...pintu],
        letak:(Array.isArray(p.letak)?p.letak:[]).filter(l=>l&&typeof l.id==='string'&&[l.x,l.z].every(Number.isFinite)&&Math.abs(l.x)<9&&Math.abs(l.z)<9).slice(0,muatHalaman).map(({id,x,z})=>({id,x,z})),
        lihat:bulat(p.lihat,maksKado),malam:p.malam===true,kenal:(Array.isArray(p.kenal)?p.kenal:[]).filter(x=>typeof x==='string').slice(0,40)}
    }catch{/* mulai dari awal */}
  }
  const simpan=()=>{try{if(!storage)throw Error();storage.setItem(kunciSimpan,JSON.stringify(d));ingatan=false}catch{ingatan=true}}
  muat()
  const H={
    muat,
    get kado(){return hitungKado(bacaProgres(storage))},
    get dibuka(){return d.dibuka},
    get siap(){return Math.max(0,H.kado-d.dibuka)},
    get kunci(){return Math.max(0,Math.min(d.dibuka,jumlahPintu)-d.pintu.length)},
    get pintuTerbuka(){return d.pintu.length},
    get malam(){return d.malam},
    aturMalam(ya){d.malam=!!ya;simpan()},
    /** Mainan yang dimiliki: {kode urut 0–47: jumlah warna}. */
    punya:n=>{let k=0;for(let i=0;i<3;i++){const u=(n%8)*6+Math.floor(n/8)+i*jumlahMainan;if(u<d.dibuka)k++}return k},
    /** Buka satu kado. Mengembalikan {n,ke,warna,rak} atau null bila tidak ada kado. */
    buka(){
      muat()
      if(H.siap<1)return null
      const n=d.dibuka++
      simpan()
      return {n,...isiKado(n),rak:rakPenuh(d.dibuka)}
    },
    terbuka:id=>semuaTerbuka()||d.pintu.includes(id),
    bukaPintu(id){
      muat()
      if(d.pintu.includes(id))return true
      if(H.kunci<1)return false
      d.pintu.push(id);simpan()
      return true
    },
    /** Pintu yang isinya sudah dimainkan atau diputar, bukan hanya terbuka. */
    dimainkan:id=>d.main.includes(id),
    catatMain(id){muat();if(!d.main.includes(id)){d.main.push(id);simpan()}},
    get letak(){return d.letak.map(l=>({...l}))},
    tata(letak){d.letak=letak.slice(0,muatHalaman).map(({id,x,z})=>({id,x:+x.toFixed(2),z:+z.toFixed(2)}));simpan()},
    /** Kabar kado hanya muncul saat jumlahnya bertambah. Kado selamat datang cukup dengan lencana. */
    baru(){muat();const k=H.kado,ya=k>d.lihat&&k>d.dibuka;if(ya){d.lihat=k;simpan()}return ya&&k>1},
    /** Benar hanya saat pertama kali. Untuk petunjuk yang cukup dibacakan sekali. */
    pertama(x){if(d.kenal.includes(x))return false;d.kenal.push(x);simpan();return true}
  }
  return H
}
