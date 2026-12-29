// E17 · Kapsul untuk setiap stasiun. Membagi rata ke empat peron, lalu mencari banyaknya kotak.
import {bervarian} from '../logika.mjs'
import {antrean,dorong} from './e13.mjs'

const kapsul=(n,sifat)=>Object.fromEntries(Array.from({length:n},(_,i)=>['kapsul'+(i+1),{rupa:'kapsul',nilai:1,nama:'kapsul energi',...sifat}]))
const peron=['merah','kuning','biru','hijau'],MUAT=12

// Lengan pembagi menyapu keempat peron sekali jalan dan memberi tiap peron sebanyak takaran.
// Peron yang lebih berat turun, jadi rel di antara peron patah selama isinya tidak sama.
const bagi=({kiriman:n,takaran})=>{
  const benda=kapsul(n),rata=n/4,isi=r=>peron.map(p=>r.banyak(p)),sama=r=>new Set(isi(r)).size<2
  const beres=r=>!r.banyak('ban')&&sama(r)
  function sapu(r,s){
    const ban=r.isi('ban'),dapat=[]
    let i=0
    if(!ban.length)return 'Ban berjalannya sudah kosong.'
    for(const p of peron){
      const ada=r.banyak(p),banyak=Math.min(r.alat('takaran'),ban.length-i,MUAT-ada)
      for(let j=0;j<banyak;j++)s.b[ban[i++]]=[p,ada+j]
      dapat.push(banyak)
    }
    ban.slice(i).forEach((x,j)=>{s.b[x][1]=j})
    return [{jenis:'sapu',dapat}]
  }
  function langkah(r){
    const x=isi(r),ban=r.banyak('ban'),lebih=x.findIndex(k=>k>rata),kurang=x.indexOf(Math.min(...x)),butuh=rata-x[kurang]
    if(lebih>=0)return dorong(r,peron[lebih],Math.min(x[lebih]-rata,butuh),peron[kurang])
    if(!sama(r))return dorong(r,'ban',Math.min(ban,butuh),peron[kurang])
    return r.alat('takaran')===butuh?{jenis:'tekan',alat:'lengan'}:{jenis:'putar',alat:'takaran',nilai:butuh}
  }
  return antrean({
    benda,
    wadah:{ban:{nama:'ban berjalan'},...Object.fromEntries(peron.map(p=>[p,{nama:'peron '+p,muat:MUAT}]))},
    letak:{ban:Object.keys(benda)},
    alat:{takaran:{rupa:'geser',nama:'takaran tiap peron',min:1,max:8,awal:takaran}},
    tekan:{lengan:{rupa:'tuas',nama:'lengan pembagi',jalan:sapu}},
    baca(r){
      const x=isi(r),paling=Math.max(...x)
      return {isi:x,ban:r.banyak('ban'),takaran:r.alat('takaran'),rel:[0,1,2].map(i=>x[i]===x[i+1]),timpang:paling-Math.min(...x),paling}
    },
    beres,
    umpan(r,k){
      const ban=r.banyak('ban'),e=k.find(e=>e.jenis!=='tekan')||{}
      if(beres(r))return {nada:'pas',kata:`Keempat peron sama tinggi. Tiap peron mendapat ${rata} kapsul!`}
      if(e.jenis==='putar')return {nada:'maju',kata:'Takarannya berubah. Lengannya belum bergerak.'}
      if(!ban)return {nada:'kurang',kata:'Semua kapsul sudah turun, tapi lantai peronnya belum rata.'}
      if(e.ke==='ban')return {nada:'kurang',kata:'Kapsulnya kembali ke ban.'}
      return sama(r)?{nada:'maju',kata:'Lantai peronnya rata. Di ban masih ada kapsul.'}:{nada:'lebih',kata:'Peron yang lebih berat turun. Relnya jadi patah.'}
    },
    langkah,
    petunjuk:r=>[
      ...(!sama(r)?['Peron mana yang paling rendah, dan mana yang paling tinggi?','Yang rendah isinya lebih banyak. Kapsulnya boleh berpindah.']
        :r.alat('takaran')===rata-isi(r)[0]?['Takarannya sudah siap. Siapa yang menurunkan kapsulnya?','Lihat lengan pembagi di ujung ban.']
        :['Kalau dibagi ke empat peron, berapa kapsul untuk satu peron?','Lihat barisan kapsul di ban. Bayangkan empat bagian sama panjang.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Kapsul melompat sendiri ke kotak yang terbuka, tepat `isi` buah tiap kotak. Anak menentukan banyaknya kotak.
const drone=({titipan:n,isi})=>{
  const muatan=kapsul(n,{warna:'biru'}),butuh=n/isi,rak=['rakKiri','rakKanan'],nama=i=>'kotak'+(i+1)
  const kotak=Array.from({length:10},(_,i)=>nama(i)),hanyaKotak=b=>b.rupa==='kotak'||'Kapsul naik lewat ban, bukan lewat rak.'
  const sendiri=()=>'Kapsulnya melompat sendiri ke kotak yang terbuka.',buka=r=>r.banyak('landasan')
  const beres=r=>buka(r)===butuh
  return antrean({
    benda:{...muatan,...Object.fromEntries(kotak.map(k=>[k,{rupa:'kotak',nilai:0,nama:'kotak drone',muat:isi,corak:String(isi)}]))},
    wadah:{
      landasan:{nama:'landasan drone',muat:10,terima:hanyaKotak},
      rakKiri:{nama:'rak kiri',muat:10,terima:hanyaKotak},rakKanan:{nama:'rak kanan',muat:10,terima:hanyaKotak},
      ban:{nama:'ban kapsul',kunci:sendiri},muatan:{nama:'isi kotak',kunci:sendiri}
    },
    letak:{rakKiri:kotak.slice(0,5),rakKanan:kotak.slice(5),ban:Object.keys(muatan)},
    sesudah(r,s){
      const naik=Math.min(n,buka(r)*isi),semua=[...r.isi('muatan'),...r.isi('ban')],lama=r.banyak('muatan')
      semua.forEach((id,i)=>{s.b[id]=i<naik?['muatan',i]:['ban',i-naik]})
      return naik===lama?[]:[{jenis:'muat',dari:lama,ke:naik}]
    },
    baca:r=>({kotak:Array.from({length:buka(r)},(_,i)=>Math.max(0,Math.min(isi,n-i*isi))),tiap:isi,ban:r.banyak('ban'),
      kosong:Math.max(0,buka(r)-butuh)}),
    beres,
    umpan(r,[e={}]){
      if(beres(r))return {nada:'pas',kata:`${butuh} kotak terisi penuh, dan bannya kosong. Drone siap terbang!`}
      if(buka(r)>butuh)return {nada:'lebih',kata:'Ada kotak yang kosong. Ia terlalu ringan dan melayang ke mana-mana.'}
      return e.ke==='landasan'?{nada:'maju',kata:'Kapsulnya melompat masuk kotak. Di ban masih ada yang menunggu.'}:{nada:'kurang',kata:'Kotaknya ditutup. Kapsulnya kembali ke ban.'}
    },
    langkah(r){
      const k=butuh-buka(r),dari=rak.find(w=>r.banyak(w))
      return k>0?dorong(r,dari,Math.min(k,r.banyak(dari)),'landasan'):dorong(r,'landasan',-k,rak.find(w=>r.banyak(w)<=10+k))
    },
    petunjuk:r=>[
      ...(buka(r)>butuh?['Kotak mana yang melayang?','Lihat kotak yang tidak kebagian kapsul.']
        :['Kapsul di ban cukup untuk berapa kotak lagi?','Lihat isi satu kotak, lalu bayangkan kapsul di ban berkelompok begitu.']),
      'Lihat, kudorong seperti ini.'
    ]
  })
}

const daftar=[
  {kiriman:24,takaran:5,titipan:24,isi:3},
  {kiriman:32,takaran:5,titipan:28,isi:4},
  {kiriman:20,takaran:3,titipan:30,isi:5}
]

export default {
  id:'E17',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'peron',kata:[
      {oleh:'tera',rasa:'senang',kata:'Empat stasiun kecil, empat peron berjajar. Semuanya menunggu kapsul.'},
      {oleh:'lipat',rasa:'tenang',kata:'Yang paling ujung sering kebagian sisa. Hari ini jangan begitu, ya.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Kita bagi sampai semuanya sama!'}
    ]},
    {jenis:'coba',id:'bagi',tempat:'peron',tugas:'Bagi semua kapsul sampai keempat peron sama tinggi.',
      buka:[
        {oleh:'tera',rasa:'tenang',kata:'Tiap peron bertumpu pada pegas. Yang isinya lebih banyak akan turun.'},
        {oleh:'guru',kata:'Geser takarannya, lalu tarik lengan pembagi. Setiap peron diberi sebanyak takaran.'}
      ],
      soal:bervarian(daftar,bagi),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Relnya lurus dari ujung ke ujung. Tidak ada yang kebagian sisa.'}
      ]},
    {jenis:'jelajah',ke:'landasan',kata:'Kiriman kedua menunggu di landasan drone.'},
    {jenis:'coba',id:'drone',tempat:'landasan',tugas:'Buka kotak drone secukupnya untuk semua kapsul.',
      buka:[
        {oleh:'tera',rasa:'tenang',kata:'Setiap kotak harus terisi penuh sebelum terbang. Lihat angka di tutupnya.'},
        {oleh:'kila',rasa:'heran',kata:'Kalau kotaknya kosong, nanti terbawa angin, dong?'}
      ],
      soal:bervarian(daftar,drone),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Setiap kapsul punya tempat, dan setiap kotak punya isi.'}
      ]},
    {jenis:'tanda',tempat:'landasan'},
    {jenis:'cerita',id:'tutup',tempat:'landasan',kata:[
      {oleh:'lipat',rasa:'heran',kata:'Satu drone sudah kembali. Kotaknya berisi sambungan antena untuk kita!'},
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah. Kita mengantar kapsul, malah kita yang ditolong.'},
      {oleh:'tera',rasa:'semangat',kata:'Tinggal kabelnya. Insya Allah antenanya bisa berdiri.'}
    ]}
  ]
}
