// E10 · Tangga yang mengingat pola. Pola naik dan turun yang selisihnya tetap, dan pasangan bilangan.
import {wadah,bervarian} from '../logika.mjs'

const warna=['merah','kuning','hijau','ungu','jingga']

// Tinggi papan sama dengan nomornya, jadi pola yang putus terasa sebagai langkah yang janggal.
const naik=({naik:{ada,lanjut,papan}})=>{
  const benda=Object.fromEntries(papan.map((n,i)=>['papan'+n,{rupa:'papan',nilai:n,label:String(n),warna:warna[i],nama:'papan '+n}]))
  const anak=['anak4','anak5'],beda=ada[1]-ada[0]
  const lihat=r=>{
    const tinggi=[...ada,...anak.map(w=>{const [id]=r.isi(w);return id?benda[id].nilai:null})]
    const putus=tinggi.findIndex((n,i)=>i&&(n===null||n-tinggi[i-1]!==beda)),i=putus<0?null:putus
    return {tinggi,beda,putus:i,langkah:i===null||tinggi[i]===null?null:tinggi[i]-tinggi[i-1],contoh:i===null?[]:tinggi.slice(i-2,i)}
  }
  return wadah({
    benda,
    wadah:{rak:{nama:'rak papan',muat:papan.length},anak4:{nama:'anak tangga keempat',muat:1,tukar:true},anak5:{nama:'anak tangga kelima',muat:1,tukar:true}},
    letak:{rak:Object.keys(benda)},
    baca:lihat,
    beres:r=>lihat(r).putus===null,
    umpan(r,kejadian){
      const {putus,langkah}=lihat(r)
      if(putus===null)return {nada:'pas',kata:'Tap, tap, tap! Tera sampai di atas.'}
      if(langkah===null)return kejadian[0]?.ke==='rak'?{nada:'kurang',kata:'Papannya kembali ke rak. Tera menunggu.'}
        :putus===3?{nada:'kurang',kata:'Tera berhenti. Di depannya masih kosong.'}:{nada:'maju',kata:'Tap! Tera naik satu langkah lagi.'}
      if(langkah>beda)return {nada:'lebih',kata:'Langkah itu terlalu tinggi. Tera menengok dua papan sebelumnya.'}
      return {nada:'kurang',kata:langkah>0?'Langkah itu terlalu pendek. Tera menengok dua papan sebelumnya.':'Papannya tidak naik. Tera menengok dua papan sebelumnya.'}
    },
    langkah(r){
      const i=lanjut.findIndex((n,i)=>r.di('papan'+n)!==anak[i])
      return i<0?null:{jenis:'pindah',benda:'papan'+lanjut[i],ke:anak[i]}
    },
    petunjuk:()=>['Berapa naiknya dari satu papan ke papan berikutnya?','Lihat balok kecil di antara dua papan yang sudah terpasang.','Lihat, seperti ini.']
  })
}

// Dua tiang menopang satu pijakan. Pijakan bisa rata padahal belum setinggi garis, jadi tingginya juga harus pas.
const tiang=({tiang:{garis,keping}})=>{
  const benda=Object.fromEntries(keping.map((n,i)=>['keping'+n,{rupa:'balok',nilai:n,panjang:n,label:String(n),warna:warna[i],nama:'keping '+n}]))
  const semua=Object.keys(benda),sisi=['kiri','kanan'],lawan={kiri:'kanan',kanan:'kiri'}
  const pasangan=keping.filter(n=>keping.includes(garis-n)&&n<garis-n).map(n=>['keping'+n,'keping'+(garis-n)])
  const susun=(r,w)=>{let dasar=0;return r.isi(w).map(id=>{const k={benda:id,dasar,tinggi:benda[id].nilai};dasar+=k.tinggi;return k})}
  return wadah({
    benda,
    wadah:{rak:{nama:'rak keping',muat:keping.length},kiri:{nama:'tiang kiri',muat:3},kanan:{nama:'tiang kanan',muat:3}},
    letak:{rak:semua},
    baca:r=>({kiri:{tinggi:r.jumlah('kiri'),susun:susun(r,'kiri')},kanan:{tinggi:r.jumlah('kanan'),susun:susun(r,'kanan')},miring:r.jumlah('kiri')-r.jumlah('kanan')}),
    beres:r=>sisi.every(w=>r.jumlah(w)===garis),
    umpan(r,kejadian){
      const [a,b]=sisi.map(w=>r.jumlah(w)),ke=kejadian[0]?.ke,tinggi=ke==='rak'?0:r.jumlah(ke)
      if(a===garis&&b===garis)return {nada:'pas',kata:'Klik! Kedua tiang setinggi garis. Pijakannya terkunci.'}
      if(ke==='rak')return {nada:'kurang',kata:'Kepingnya kembali ke rak. Tiangnya jadi lebih pendek.'}
      if(tinggi>garis)return {nada:'lebih',kata:`Tiang ${ke} melewati garis.`}
      if(a===b)return {nada:'kurang',kata:'Pijakannya rata, tapi masih di bawah garis.'}
      return {nada:'maju',kata:tinggi===garis?`Tiang ${ke} sudah setinggi garis. Pijakannya masih miring.`:`Tiang ${ke} bertambah tinggi. Pijakannya miring.`}
    },
    // Dua cara membagi pasangan ke dua tiang. Pilih yang paling dekat dengan susunan anak, turunkan yang salah dulu.
    langkah(r){
      const rencana=sisi.map(w=>Object.fromEntries([...pasangan[0].map(id=>[id,w]),...pasangan[1].map(id=>[id,lawan[w]])]))
      const salah=rencana.map(t=>semua.filter(id=>r.di(id)!==(t[id]||'rak'))),i=salah[1].length<salah[0].length?1:0
      const ke=id=>rencana[i][id]||'rak',bisa=salah[i].filter(id=>r.kosong(ke(id))>=0),id=bisa.find(id=>r.di(id)!=='rak')||bisa[0]
      return id?{jenis:'pindah',benda:id,ke:ke(id)}:null
    },
    petunjuk:r=>[
      ...(sisi.some(w=>r.jumlah(w)>garis)?['Tiang mana yang melewati garis?','Lihat keping yang paling atas.']
        :sisi.some(w=>r.jumlah(w)&&r.jumlah(w)<garis)?['Seberapa jauh lagi tiang ini sampai ke garis?','Cari keping yang tingginya sama dengan bagian yang kosong.']
        :['Dua keping mana yang bersama-sama setinggi garis?','Nomor keping menunjukkan tingginya.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Papan digeser naik turun seperti penggeser. Balok kecil di antara dua papan memperlihatkan selisihnya.
const turun=({turun:{mula,beda,awal}})=>{
  const papan=['papan3','papan4','papan5'],urutan=['ketiga','keempat','kelima'],tujuan=awal.map((_,i)=>mula-beda*(i+2))
  const lihat=r=>{
    const tinggi=[mula,mula-beda,...papan.map(id=>r.alat(id))],selisih=tinggi.slice(1).map((n,i)=>tinggi[i]-n)
    const putus=selisih.findIndex(n=>n!==beda)
    return {tinggi,beda,selisih,putus:putus<0?null:putus+1,contoh:putus<1?[]:tinggi.slice(putus-1,putus+1)}
  }
  return wadah({
    alat:Object.fromEntries(papan.map((id,i)=>[id,{rupa:'geser',nama:'papan '+urutan[i],min:0,max:20,awal:awal[i]}])),
    baca:lihat,
    beres:r=>lihat(r).putus===null,
    umpan(r,kejadian){
      const {putus,selisih}=lihat(r),diubah=papan.indexOf(kejadian[0]?.alat)+2
      if(putus===null)return {nada:'pas',kata:'Duk, duk, duk! Gulungnya turun sampai ke bawah.'}
      if(putus>diubah)return {nada:'maju',kata:'Duk! Gulungnya turun lebih jauh.'}
      const n=selisih[putus-1],di=`Di papan ${urutan[putus-2]}, gulungnya`
      if(n<0)return {nada:'kurang',kata:di+' membentur dan berbalik.'}
      return n<beda?{nada:'kurang',kata:di+' berhenti. Turunnya terlalu landai.'}:{nada:'lebih',kata:di+' terguling. Turunnya terlalu dalam.'}
    },
    langkah(r){
      const i=papan.findIndex((id,i)=>r.alat(id)!==tujuan[i])
      return i<0?null:{jenis:'putar',alat:papan[i],nilai:tujuan[i]}
    },
    petunjuk:()=>['Berapa turunnya dari papan pertama ke papan kedua?','Balok kecil di antara papan menunjukkan turunnya.','Lihat, seperti ini.']
  })
}

export const angka=[
  {naik:{ada:[2,4,6],lanjut:[8,10],papan:[9,10,7,8,12]},tiang:{garis:10,keping:[3,6,5,4,7]},turun:{mula:20,beda:3,awal:[10,16,5]}},
  {naik:{ada:[3,6,9],lanjut:[12,15],papan:[15,10,12,14,18]},tiang:{garis:15,keping:[8,6,5,9,7]},turun:{mula:20,beda:4,awal:[17,3,9]}},
  {naik:{ada:[4,8,12],lanjut:[16,20],papan:[14,20,18,16,13]},tiang:{garis:13,keping:[9,5,6,8,4]},turun:{mula:19,beda:2,awal:[9,17,4]}}
]

export default {
  id:'E10',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'tangga',kata:[
      {oleh:'kila',rasa:'heran',kata:'Tangganya bolong! Papannya tertumpuk di pojok sana.'},
      {oleh:'tera',rasa:'cemas',kata:'Kalau langkahnya tidak sama, aku tersandung.'},
      {oleh:'lipat',rasa:'tenang',kata:'Pelan-pelan saja, Tera. Kami menunggumu.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah, kita perbaiki dari bawah.'}
    ]},
    {jenis:'coba',id:'naik',tempat:'tangga',tugas:'Lanjutkan tangganya supaya Tera bisa terus naik.',
      buka:[{oleh:'guru',kata:'Nomor papan menunjukkan tingginya. Tera naik kalau semua langkahnya sama.'}],
      soal:bervarian(angka,naik),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Tinggi langkahnya selalu sama. Aku jadi hafal!'}]},
    {jenis:'coba',id:'tiang',tempat:'tangga',tugas:'Topang pijakan terakhir dengan dua tiang.',
      buka:[
        {oleh:'tera',rasa:'cemas',kata:'Pijakan terakhir bergoyang. Tiangnya terlepas.'},
        {oleh:'guru',kata:'Tumpuk keping di kedua tiang sampai setinggi garis.'}
      ],
      soal:bervarian(angka,tiang),
      tutup:[{oleh:'lipat',rasa:'heran',kata:'Kepingnya berbeda, tapi kedua tiang sama tinggi!'}]},
    {jenis:'jelajah',ke:'atap',kata:'Tangganya kuat. Ayo naik ke atap pasar.'},
    {jenis:'coba',id:'turun',tempat:'atap',tugas:'Geser papan supaya gulung pita turun dengan langkah yang sama.',
      buka:[
        {oleh:'guru',kata:'Jalur ini turun ke pelabuhan. Papannya naik turun tidak beraturan.'},
        {oleh:'guru',kata:'Dua papan pertama sudah benar. Geser tiga papan berikutnya.'}
      ],
      soal:bervarian(angka,turun),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Duk, duk, duk! Aku mau lihat sekali lagi!'}]},
    {jenis:'tanda',tempat:'atap'},
    {jenis:'cerita',id:'tutup',tempat:'atap',kata:[
      {oleh:'kila',rasa:'heran',kata:'Masya Allah, lihat ke bawah! Banyak sekali gulung yang terang.'},
      {oleh:'tera',rasa:'senang',kata:'Itu pelabuhan kargo. Alhamdulillah, jalannya sudah tersambung.'},
      {oleh:'kila',rasa:'semangat',kata:'Aku duluan! Eh, tidak jadi. Kita sama-sama saja.'}
    ]}
  ]
}
