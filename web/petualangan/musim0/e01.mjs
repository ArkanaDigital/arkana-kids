// E01 · Tiga ketukan di Kota Balok. Membilang, menambah dan mengambil balok sampai 5.
import {wadah,bervarian,cukupkan} from '../logika.mjs'

const warna=['merah','kuning','biru','hijau','ungu']
const balok=Object.fromEntries(warna.map((w,i)=>['balok'+(i+1),{rupa:'balok',nilai:1,warna:w,nama:'balok '+w}]))
const semua=Object.keys(balok)
const kata=n=>['nol','satu','dua','tiga','empat','lima'][n]

// Tiap balok menyalakan satu ruas. Dudukan di ujung tuas membuat kelebihan benar-benar bisa dicoba.
const jembatan=({jembatan:n})=>wadah({
  benda:balok,
  wadah:{
    rak:{nama:'rak balok',muat:5},
    jembatan:{nama:'soket jembatan',muat:n},
    ujung:{nama:'dudukan di ujung tuas',muat:2}
  },
  letak:{rak:semua},
  baca:r=>({ruas:r.banyak('jembatan'),butuh:n,miring:r.banyak('ujung')}),
  beres:r=>r.banyak('jembatan')===n&&!r.banyak('ujung'),
  umpan(r){
    if(r.banyak('ujung'))return {nada:'lebih',kata:'Lihat, ujung jembatannya turun. Apa yang bisa kita pindahkan?'}
    const ada=r.banyak('jembatan')
    if(ada<n)return {nada:ada?'maju':'kurang',kata:ada?`${kata(ada)[0].toUpperCase()+kata(ada).slice(1)} ruas menyala. Masih ada soket yang gelap.`:'Semua soket masih gelap.'}
    return {nada:'pas',kata:'Jembatannya rata!'}
  },
  langkah:r=>cukupkan(r,{jembatan:n,ujung:0},'rak'),
  petunjuk:r=>[
    r.banyak('ujung')?'Mengapa ujung jembatannya turun?':'Berapa soket yang masih gelap?',
    r.banyak('ujung')?'Balok di ujung tuas terlalu berat di sana.':'Satu balok menyalakan satu ruas.',
    'Lihat, seperti ini.'
  ]
})

const sambungan=({jembatan:n,rel:m})=>wadah({
  benda:balok,
  wadah:{
    jembatan:{nama:'soket jembatan',muat:n},
    keranjang:{nama:'keranjang Kila',muat:5},
    rel:{nama:'soket sambungan rel',muat:m}
  },
  letak:{jembatan:semua.slice(0,n),keranjang:semua.slice(n,n+m)},
  baca:r=>({lampu:r.banyak('jembatan')+r.banyak('rel'),butuh:n+m}),
  beres:r=>r.banyak('jembatan')===n&&r.banyak('rel')===m,
  umpan(r){
    const lampu=r.banyak('jembatan')+r.banyak('rel')
    if(r.banyak('jembatan')<n)return {nada:'kurang',kata:'Ruas di belakang jadi gelap. Jembatan juga butuh baloknya.'}
    if(lampu<n+m)return {nada:'maju',kata:`Sudah ${kata(lampu)} lampu. Ujungnya masih gelap.`}
    return {nada:'pas',kata:`${kata(lampu)[0].toUpperCase()+kata(lampu).slice(1)} lampu menyala!`}
  },
  langkah:r=>cukupkan(r,{jembatan:n,rel:m},'keranjang'),
  petunjuk:()=>['Berapa lampu yang sudah menyala?','Masih ada balok di keranjang Kila.','Lihat, seperti ini.']
})

// Jembatan sudah dikunci, jadi mengambil satu balok dari jalur yang telah dilewati tetap aman.
const kait=({jembatan:n,rel:m})=>wadah({
  benda:Object.fromEntries(semua.slice(0,n+m).map(id=>[id,balok[id]])),
  wadah:{
    jembatan:{nama:'soket jembatan',muat:n},
    rel:{nama:'soket sambungan rel',muat:m},
    kait:{nama:'kait peti',muat:1}
  },
  letak:{jembatan:semua.slice(0,n),rel:semua.slice(n,n+m)},
  baca:r=>({lampu:r.banyak('jembatan')+r.banyak('rel'),kait:r.banyak('kait')}),
  beres:r=>r.banyak('kait')===1,
  umpan(r){
    const lampu=r.banyak('jembatan')+r.banyak('rel')
    return r.banyak('kait')?{nada:'pas',kata:`Kait terbuka. Masih ${kata(lampu)} lampu yang menyala.`}:{nada:'kurang',kata:'Kaitnya masih kosong.'}
  },
  langkah:r=>r.banyak('kait')?null:{jenis:'pindah',benda:r.isi('rel').at(-1)||r.isi('jembatan')[0],ke:'kait'},
  petunjuk:()=>['Balok mana yang boleh kita pinjam?','Jembatan di belakang sudah kita lewati dan terkunci aman.','Lihat, seperti ini.']
})

const angka=[{jembatan:3,rel:2},{jembatan:2,rel:3},{jembatan:4,rel:1}]

export default {
  id:'E01',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'dermaga',kata:[
      {oleh:'guru',kata:'Badai debu bintang baru reda. Jembatan Kota Balok putus.'},
      {oleh:'kila',rasa:'heran',kata:'Dengar itu? Tok, tok, tok.'},
      {oleh:'kila',rasa:'semangat',kata:'Ada yang memanggil dari seberang. Bismillah, yuk kita tolong!'}
    ]},
    {jenis:'jelajah',ke:'panel',kata:'Ketuk cahaya di tanah. Kila akan berjalan ke sana.'},
    {jenis:'coba',id:'jembatan',tempat:'panel',tugas:'Ratakan jembatan dengan balok.',
      buka:[{oleh:'guru',kata:'Satu balok menyalakan satu ruas jembatan. Pindahkan balok ke soket.'}],
      soal:bervarian(angka,jembatan),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Alhamdulillah, jembatannya rata. Sekarang kita bisa lewat!'}]},
    {jenis:'jelajah',ke:'seberang',kata:'Ajak Kila menyeberang.'},
    {jenis:'coba',id:'sambungan',tempat:'seberang',terus:{dari:'jembatan',peta:{rak:'keranjang'}},tugas:'Nyalakan semua lampu sampai ke peti.',
      buka:[{oleh:'kila',rasa:'heran',kata:'Sambungan ini gelap. Balok di keranjang bisa menolong.'}],
      soal:bervarian(angka,sambungan),
      tutup:[{oleh:'guru',kata:'Ayo hitung lampunya. Satu, dua, tiga, empat, lima!'}]},
    {jenis:'jelajah',ke:'peti',kata:'Petinya sudah dekat.'},
    {jenis:'coba',id:'kait',tempat:'peti',terus:{dari:'sambungan'},tugas:'Pinjam satu balok untuk membuka kait.',
      buka:[
        {oleh:'tera',rasa:'cemas',kata:'Tok, tok, tok! Aku di dalam sini.'},
        {oleh:'kila',rasa:'tenang',kata:'Kaitnya butuh satu balok. Kita pinjam dari jalan yang sudah dilewati.'}
      ],
      soal:bervarian(angka,kait),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Assalamu’alaikum! Aku Tera. Aku mengetuk tiga kali dan kalian datang.'},
        {oleh:'kila',rasa:'senang',kata:'Wa’alaikumussalam, Tera. Alhamdulillah kamu selamat.'}
      ]},
    {jenis:'tanda',tempat:'peti'},
    {jenis:'cerita',id:'tutup',tempat:'peti',kata:[
      {oleh:'tera',rasa:'heran',kata:'Surat ini untuk yang paling akhir pulang. Di petaku ada tujuh cahaya.'},
      {oleh:'kila',rasa:'heran',kata:'Tujuh cahaya? Tapi menaranya cuma enam.'},
      {oleh:'kila',rasa:'tenang',kata:'Cahayaku kecil. Ini titipan Allah. Insya Allah cukup untuk menolong.'},
      {oleh:'tera',rasa:'semangat',kata:'Lihat, ada tiket kereta. Ayo ke stasiun!'}
    ]}
  ]
}
