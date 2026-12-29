// E14 · Dua kiriman inti. Menjumlahkan tiga angka dengan menukar sepuluh benda menjadi satu kemasan.
import {bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'
import {angka,antrean,daya,dorong,hitung,meja,muatan,penukar,ruang} from './e13.mjs'

const Kata=n=>ucap(n)[0].toUpperCase()+ucap(n).slice(1)
const tukar=penukar(ruang),isiTukar={puluhan:'Sepuluh sel terkunci jadi satu batang.',ratusan:'Sepuluh batang terkunci jadi satu kubus.'}
const goyang=r=>hitung(r).map((n,i)=>i>0&&n>9)
const sesak=r=>['satuan','puluhan'].find(w=>r.banyak(w)>9)

// Tuas menuang seluruh muatan satu gerobak. Baki yang berisi sepuluh atau lebih bergetar sampai ditukar.
const gabung=({kiriman})=>{
  const gudang=['timur','barat'],isi=kiriman.map((n,i)=>muatan(angka(n),gudang[i]+'-'))
  const tuang=dari=>(r,s)=>{
    const muat=r.isi(dari),ke=x=>ruang[['kubus','batang','sel'].indexOf(r.benda(x).rupa)]
    if(!muat.length)return 'Gerobaknya sudah kosong.'
    if(ruang.some(w=>muat.filter(x=>ke(x)===w).length>tempat[w].muat-r.banyak(w)))return 'Bakinya masih sesak. Muatan ini belum bisa turun.'
    for(const x of muat)s.b[x]=[ke(x),r.banyak(ke(x))]
    return [{jenis:'tuang',dari,isi:muat}]
  }
  const tempat={
    ...Object.fromEntries(gudang.map(w=>[w,{nama:'gerobak gudang '+w,kunci:()=>'Muatan ini turun lewat tuas gudangnya.'}])),
    ...meja([9,30,30],['baki ratusan','baki puluhan','baki satuan'])
  }
  const turun=r=>gudang.every(w=>!r.banyak(w)),beres=r=>turun(r)&&!sesak(r)
  const langkah=r=>sesak(r)?{jenis:'kemas',wadah:sesak(r)}:{jenis:'tekan',alat:gudang.find(w=>r.banyak(w))}
  return antrean({
    benda:{...isi[0].benda,...isi[1].benda},
    wadah:tempat,
    letak:Object.fromEntries(gudang.map((w,i)=>[w,isi[i].id.flat()])),
    kemas:tukar,
    tekan:Object.fromEntries(gudang.map(w=>[w,{rupa:'tuas',nama:'tuas gudang '+w,jalan:tuang(w)}])),
    baca:r=>({angka:hitung(r),jumlah:daya(r),goyang:goyang(r),gerobak:gudang.map(w=>r.jumlah(w)),kiriman}),
    beres,
    umpan(r,k){
      const e=k.find(e=>e.jenis!=='tekan')||{}
      if(beres(r))return {nada:'pas',kata:Kata(daya(r))+' sel, dan semua baki tenang. Palangnya terangkat!'}
      if(e.jenis==='kemas')return {nada:'maju',kata:isiTukar[e.wadah]+(sesak(r)?' Masih ada baki yang bergetar.':' Bakinya tenang.')}
      if(e.jenis==='buka')return {nada:'kurang',kata:'Bungkusnya terbuka. Isinya masih sepuluh.'}
      return sesak(r)?{nada:'lebih',kata:'Bakinya meluap dan bergetar!'}:{nada:'maju',kata:'Muatannya turun ke meja. Bakinya tenang.'}
    },
    langkah,
    petunjuk:r=>sesak(r)
      ?['Baki mana yang bergetar?','Hitung isinya. Sepuluh benda muat dalam satu bungkus.','Lihat, sepuluh benda lewat pintu penukar.']
      :['Kiriman gudang mana yang belum turun?','Lihat gerobak yang masih penuh di samping meja.','Lihat, tuasnya ditarik begini.']
  })
}

// Penjepit lift hanya memegang kubus. Tambahan yang tepat membuat ruang satuan dan puluhan kembali nol.
const lift=({muatan:awal,tujuan})=>{
  const isi=muatan(angka(awal)),rak=muatan([0,9,9],'rak-'),dari=['','rakBatang','rakSel']
  const lepas=r=>r.banyak('puluhan')+r.banyak('satuan'),beres=r=>!lepas(r)&&daya(r)===tujuan
  // Baki pertama yang masih berisi, dan apakah isi raknya cukup untuk menggenapkan sepuluh.
  const baki=r=>{const i=r.banyak('satuan')?2:1,ada=r.banyak(ruang[i]);return {i,ada,genap:ada+r.banyak(dari[i])>9}}
  const langkah=r=>{
    if(sesak(r))return {jenis:'kemas',wadah:sesak(r)}
    const {i,ada,genap}=baki(r)
    return genap?dorong(r,dari[i],10-ada,ruang[i]):dorong(r,ruang[i],ada,dari[i])
  }
  return antrean({
    benda:{...isi.benda,...rak.benda},
    wadah:{...meja([9,30,30],['penjepit lift','baki puluhan','baki satuan']),...meja([0,9,9],['','rak batang','rak sel'],dari)},
    letak:{...Object.fromEntries(ruang.map((w,i)=>[w,isi.id[i]])),rakBatang:rak.id[1],rakSel:rak.id[2]},
    kemas:tukar,
    baca:r=>({angka:hitung(r),jumlah:daya(r),tambahan:daya(r)-awal,goyang:goyang(r),lepas:lepas(r),tinggi:r.banyak('ratusan'),puncak:tujuan/100}),
    beres,
    umpan(r,[e={}]){
      if(beres(r))return {nada:'pas',kata:'Semua jadi kubus. Liftnya mengangkat rangka menara!'}
      if(e.jenis==='buka')return {nada:'kurang',kata:'Bungkusnya terbuka. Isinya masih sepuluh.'}
      if(e.jenis==='kemas')return {nada:'maju',kata:isiTukar[e.wadah]+(e.wadah==='ratusan'?' Penjepitnya memegang erat.':'')}
      if(!ruang.includes(e.ke))return {nada:'kurang',kata:'Muatannya kembali ke rak.'}
      return sesak(r)?{nada:'maju',kata:'Bakinya penuh dan bergetar. Pintu penukarnya berkedip.'}:{nada:'maju',kata:'Bakinya bertambah isi. Penjepitnya belum bisa memegang.'}
    },
    langkah,
    petunjuk(r){
      const {i,genap}=baki(r),x=['','batang','sel'][i]
      return [
        ...(sesak(r)?['Baki mana yang bergetar?','Sepuluh benda yang sama muat dalam satu bungkus.']
          :genap?[`Kurang berapa ${x} lagi supaya bisa dibungkus?`,`Hitung ${x} di baki, lalu lihat pintu yang menunggu sepuluh.`]
          :[`Masih cukupkah ${x} di rak untuk satu bungkus?`,'Penjepitnya hanya terganggu oleh yang lepas di baki.']),
        'Lihat, seperti ini.'
      ]
    }
  })
}

const daftar=[
  {kiriman:[168,157],muatan:325,tujuan:400},
  {kiriman:[275,148],muatan:423,tujuan:500},
  {kiriman:[128,75],muatan:203,tujuan:300}
]

export default {
  id:'E14',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'gudang',kata:[
      {oleh:'lipat',rasa:'senang',kata:'Ini dia gerbong kosong yang tadi tertinggal. Sekarang gilirannya diisi.'},
      {oleh:'tera',rasa:'tenang',kata:'Gudang timur dan gudang barat sama-sama mengirim sel. Semuanya turun ke meja ini.'},
      {oleh:'kila',rasa:'semangat',kata:'Dua kiriman jadi satu. Bismillah, tarik tuasnya!'}
    ]},
    {jenis:'coba',id:'gabung',tempat:'gudang',tugas:'Satukan dua kiriman sampai semua baki tenang.',
      buka:[
        {oleh:'guru',kata:'Tiap gudang punya satu tuas. Perhatikan bakinya waktu muatan turun.'},
        {oleh:'lipat',rasa:'cemas',kata:'Kalau bakinya meluap, palang jalan tidak mau terangkat.'},
        {oleh:'guru',kata:'Baki yang bergetar bisa dilonggarkan lewat pintu penukar di sebelahnya.'}
      ],
      soal:bervarian(daftar,gabung),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Bungkusnya bening. Isinya masih kelihatan, tidak ada yang hilang.'},
        {oleh:'lipat',rasa:'senang',kata:'Bakinya lega lagi. Selalu sisakan tempat untuk yang datang nanti.'}
      ]},
    {jenis:'jelajah',ke:'lift',kata:'Ikuti gerbong ke lift rangka menara.'},
    {jenis:'coba',id:'lift',tempat:'lift',tugas:'Tambah isi sampai semua muatan jadi kubus penuh.',
      buka:[
        {oleh:'tera',rasa:'heran',kata:'Penjepit lift hanya bisa memegang kubus. Yang lepas akan tergelincir.'},
        {oleh:'lipat',rasa:'tenang',kata:'Rak samping menyimpan cadangan. Ambil secukupnya, sisanya untuk yang lain.'}
      ],
      soal:bervarian(daftar,lift),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Ruang satuan nol, ruang puluhan nol. Semuanya sudah jadi ratusan.'},
        {oleh:'kila',rasa:'senang',kata:'Liftnya naik! Rangka menara ketiga sudah sampai di atas.'}
      ]},
    {jenis:'tanda',tempat:'lift'},
    {jenis:'cerita',id:'tutup',tempat:'lift',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, rangkanya terpasang. Dua gudang, satu tujuan.'},
      {oleh:'lipat',rasa:'tenang',kata:'Sel yang tersisa kukembalikan ke rak. Siapa tahu ada yang butuh.'},
      {oleh:'tera',rasa:'cemas',kata:'Jarumku bergetar. Di tepi nebula ada stasiun yang kekurangan tenaga.'}
    ]}
  ]
}
