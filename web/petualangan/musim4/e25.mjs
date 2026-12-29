// E25 · Lift sepuluh ribu. Nilai tempat sampai 10.000: sepuluh dikemas jadi satu saat naik, dibuka lagi saat turun.
import {wadah,bervarian} from '../logika.mjs'

const tempat=[1000,100,10,1]
const nama={1000:'ribuan',100:'ratusan',10:'puluhan',1:'satuan'}
const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const digit=(n,p)=>Math.floor(n/p)%10

// Empat roda nilai tempat mengangkat Lipat menembus awan. Tingginya jumlah keempat roda.
const terbang=({lift})=>{
  const tinggi=r=>tempat.reduce((n,p)=>n+p*r.alat(nama[p]),0)
  const beda=r=>tempat.find(p=>r.alat(nama[p])!==digit(lift,p))
  return wadah({
    alat:Object.fromEntries(tempat.map(p=>[nama[p],{rupa:'roda',nama:'roda '+nama[p],nilai:p,min:0,max:9,mentok:'Roda ini hanya punya angka 0 sampai 9.'}])),
    baca:r=>({tinggi:tinggi(r),sasaran:lift,selisih:lift-tinggi(r),roda:tempat.map(p=>r.alat(nama[p]))}),
    beres:r=>tinggi(r)===lift,
    umpan(r){
      const jarak=lift-tinggi(r)
      if(!jarak)return {nada:'pas',kata:'Lipat dan lift sejajar. Kedua pintunya berhadapan.'}
      if(jarak<0)return {nada:'lebih',kata:'Lipat terbang melewati lift. Liftnya sekarang ada di bawah.'}
      return jarak<1000?{nada:'maju',kata:'Lantai lift sudah kelihatan di atas Lipat.'}
        :{nada:'kurang',kata:`Lipat melayang di ${ribu(tinggi(r))} meter. Liftnya belum kelihatan.`}
    },
    langkah(r){const p=beda(r);return p?{jenis:'putar',alat:nama[p],nilai:digit(lift,p)}:null},
    petunjuk(r){
      const n=nama[beda(r)||1]
      return [`Di papan lift, angka mana yang menunjukkan ${n}?`,`Bandingkan angka itu dengan roda ${n}.`,`Lihat, roda ${n} ini berputar.`]
    }
  })
}

// Tinggi lift adalah jumlah modul di dalam tabung. Mengemas dan membuka modul tidak mengubah tingginya.
const modul=n=>({rupa:'modul'+n,nilai:n,nama:'modul '+ribu(n),label:ribu(n)+' m'})
const kemasan=[10000,1000,100,10].map(n=>({dari:'modul'+n/10,banyak:10,jadi:'modul'+n,nama:'modul '+ribu(n)}))
const tumpuk=(awalan,banyak)=>tempat.flatMap(p=>Array.from({length:banyak(p)},(_,i)=>[`${awalan}${p}_${i+1}`,modul(p)]))
const ruang={lift:{nama:'tabung pengangkat',muat:40},rak:{nama:'lantai lift'}}
const pilah=(r,w)=>{
  const t={10000:[],1000:[],100:[],10:[],1:[]}
  for(const id of r.isi(w))t[r.benda(id).nilai].push(id)
  return t
}
const bacaLift=sasaran=>r=>{
  const tinggi=r.jumlah('lift'),tabung=pilah(r,'lift')
  return {tinggi,sasaran,selisih:sasaran-tinggi,puncak:tinggi+r.jumlah('rak'),tabung,istirahat:pilah(r,'rak'),
    penuh:tempat.filter(p=>tabung[p].length>=10)}
}

/** Pindahkan modul terbesar yang tidak melebihi selisih. Kemas dulu bila bisa, buka bila semuanya terlalu besar. */
const menuju=(r,sasaran)=>{
  const beda=sasaran-r.jumlah('lift'),jarak=Math.abs(beda),[dari,ke]=beda>0?['rak','lift']:['lift','rak']
  if(!beda)return null
  const isi=pilah(r,dari),ada=[10000,...tempat].filter(p=>isi[p].length),penuh=ada.find(p=>isi[p].length>=10)
  if(penuh*10<=jarak)return {jenis:'kemas',wadah:dari}
  const cocok=ada.find(p=>p<=jarak)
  if(cocok)return ke==='lift'&&r.kosong('lift')<0?{jenis:'kemas',wadah:'lift'}:{jenis:'pindah',benda:isi[cocok].at(-1),ke}
  return dari==='lift'&&r.banyak('lift')>31?{jenis:'kemas',wadah:'lift'}:{jenis:'buka',benda:isi[ada.at(-1)].at(-1)}
}

/** Modul yang sama bisa saling menggantikan, jadi cukup satu wakil dari tiap tumpukan. */
const ringkas=soal=>({...soal,mungkin(s){
  const r=soal.pembaca(s),sisa=ruang.lift.muat-r.banyak('lift')
  return [['lift','rak'],['rak','lift']].flatMap(([w,ke])=>{
    const isi=pilah(r,w),hasil=tempat.some(p=>isi[p].length>=10)?[{jenis:'kemas',wadah:w}]:[]
    for(const p of [10000,...tempat].filter(p=>isi[p].length)){
      const benda=isi[p].at(-1)
      if(ke==='rak'||sisa>0)hasil.push({jenis:'pindah',benda,ke})
      if(p>1&&(w==='rak'||sisa>=9))hasil.push({jenis:'buka',benda})
    }
    return hasil
  })
}})
const antar={pindah:'Lihat, modul ini berpindah.',kemas:'Lihat, sepuluh modul ini dikemas.',buka:'Lihat, modul ini dibuka.'}
const kabarModul=(r,kejadian)=>{
  const k=kejadian.find(k=>k.jenis==='kemas'||k.jenis==='buka')
  if(!k)return null
  const n=ribu(r.benda([k.jadi].flat()[0]).nilai)
  return {nada:'maju',kata:k.jenis==='kemas'?`Sepuluh modul menyatu jadi satu modul ${n}. Liftnya tidak bergerak.`
    :`Satu modul terbuka jadi sepuluh modul ${n}. Liftnya tidak bergerak.`}
}

const naik=({lift,cadangan})=>{
  const kerja=tumpuk('m',p=>digit(lift,p)),lepas=tumpuk('c',p=>cadangan[p])
  const terkunci=r=>r.banyak('lift')===1&&r.jumlah('lift')===10000
  const langkah=r=>terkunci(r)?null:menuju(r,10000)||{jenis:'kemas',wadah:'lift'}
  return ringkas(wadah({
    benda:Object.fromEntries([...kerja,...lepas]),wadah:ruang,kemas:kemasan,
    letak:{lift:kerja.map(([id])=>id),rak:lepas.map(([id])=>id)},
    baca:bacaLift(10000),beres:terkunci,langkah,
    umpan(r,kejadian){
      const t=r.jumlah('lift')
      if(terkunci(r))return {nada:'pas',kata:'Klik! Satu modul 10.000 mengunci lift di cincin orbit.'}
      const kabar=kabarModul(r,kejadian)
      if(kabar)return kabar
      if(t>10000)return {nada:'lebih',kata:'Lift melewati cincin. Cincinnya sekarang di bawah lantai.'}
      if(t===10000)return {nada:'maju',kata:'Lift sejajar dengan cincin, tetapi soketnya hanya muat satu modul.'}
      return {nada:kejadian.some(k=>k.ke==='lift')?'maju':'kurang',kata:`Lift berhenti di ${ribu(t)} meter. Cincinnya masih di atas.`}
    },
    petunjuk(r){
      const t=r.jumlah('lift'),akhir=antar[langkah(r)?.jenis||'kemas']
      if(t<10000)return ['Berapa meter lagi jarak lift ke cincin?','Lihat tabung mana yang hampir berisi sepuluh modul.',akhir]
      if(t>10000)return ['Mengapa cincinnya sekarang ada di bawah lantai?','Modul yang istirahat di lantai tidak ikut mengangkat.',akhir]
      return ['Tabung mana yang berisi sepuluh modul?','Sepuluh modul yang sama bisa dikemas jadi satu.',akhir]
    }
  }))
}

const turun=({teras})=>{
  const langkah=r=>menuju(r,teras)
  return ringkas(wadah({
    benda:{puncak:modul(10000)},wadah:ruang,kemas:kemasan,letak:{lift:['puncak']},
    baca:bacaLift(teras),beres:r=>r.jumlah('lift')===teras,langkah,
    umpan(r,kejadian){
      const t=r.jumlah('lift')
      if(t===teras)return {nada:'pas',kata:'Lantai lift rata dengan teras perawatan.'}
      const kabar=kabarModul(r,kejadian)
      if(kabar)return kabar
      if(t<teras)return {nada:'lebih',kata:'Lift turun melewati teras. Terasnya sekarang ada di atas.'}
      return {nada:kejadian.some(k=>k.ke==='rak')?'maju':'kurang',kata:`Lift berhenti di ${ribu(t)} meter. Terasnya masih di bawah.`}
    },
    petunjuk(r){
      const a=langkah(r),akhir=antar[a?.jenis||'pindah']
      if(r.jumlah('lift')<teras)return ['Mengapa terasnya sekarang ada di atas?','Modul yang istirahat bisa bekerja lagi.',akhir]
      if(a?.jenis==='buka')return ['Adakah modul yang cukup kecil untuk diistirahatkan?','Satu modul berisi sepuluh modul yang lebih kecil.',akhir]
      return ['Berapa meter lagi jarak lift ke teras?','Bandingkan papan lift dengan papan teras.',akhir]
    }
  }))
}

const angka=[
  {lift:9480,teras:9750,cadangan:{1000:1,100:6,10:4,1:2}},
  {lift:9697,teras:9798,cadangan:{1000:1,100:4,10:2,1:5}},
  {lift:8980,teras:9860,cadangan:{1000:2,100:2,10:4,1:2}}
]

export default {
  id:'E25',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'dermaga',kata:[
      {oleh:'guru',kata:'Kila si lentera, Tera si kompas, dan kapal Lipat sudah menyalakan empat mercusuar untuk kapal yang pulang.'},
      {oleh:'guru',kata:'Di peta ada tujuh cahaya, padahal menaranya enam. Denah dari prisma menunjuk observatorium di atas awan.'},
      {oleh:'tera',rasa:'semangat',kata:'Dari tempat setinggi itu, mungkin menara ketujuh kelihatan!'},
      {oleh:'kila',rasa:'tenang',kata:'Bismillah. Kita naik pelan-pelan dan lihat baik-baik, ya.'}
    ]},
    {jenis:'coba',id:'terbang',tempat:'dermaga',tugas:'Terbangkan Lipat sampai sejajar dengan lift yang macet.',
      buka:[
        {oleh:'lipat',rasa:'senang',kata:'Assalamu’alaikum! Naiklah, masih ada tempat. Jangan lupa doa naik kendaraan, ya.'},
        {oleh:'tera',kata:'Liftnya macet jauh di atas. Cocokkan tinggi Lipat dengan papan di lift itu.'}
      ],
      soal:bervarian(angka,terbang),
      tutup:[{oleh:'lipat',rasa:'tenang',kata:'Pintu kita sudah berhadapan. Silakan melangkah, aku tunggu di sini.'}]},
    {jenis:'jelajah',ke:'lift',kata:'Ajak Kila melangkah masuk ke lift.'},
    {jenis:'coba',id:'naik',tempat:'lift',tugas:'Angkat lift ke cincin 10.000 meter, lalu kemas semuanya jadi satu modul.',
      buka:[
        {oleh:'tera',kata:'Modul di dalam tabung ikut mengangkat lift. Modul di lantai sedang istirahat.'},
        {oleh:'kila',rasa:'heran',kata:'Soket di cincin cuma muat satu modul. Bagaimana caranya semua modul ini jadi satu?'}
      ],
      soal:bervarian(angka,naik),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Puluhan, ratusan, ribuan, semuanya bergantian menyatu. Sekarang tinggal satu modul besar!'}]},
    {jenis:'jelajah',ke:'cincin',kata:'Ajak Kila memandang langit dari cincin orbit.'},
    {jenis:'cerita',id:'langit',tempat:'cincin',kata:[
      {oleh:'tera',rasa:'heran',kata:'Masya Allah. Planetnya banyak, tetapi tidak ada yang saling bertabrakan.'},
      {oleh:'tera',rasa:'malu',kata:'Menaranya masih enam. Kukira dari sini semuanya akan kelihatan.'},
      {oleh:'kila',rasa:'tenang',kata:'Hanya Allah yang melihat semuanya. Kita cari alat supaya bisa melihat lebih teliti, yuk.'}
    ]},
    {jenis:'tanda',tempat:'cincin'},
    {jenis:'coba',id:'turun',tempat:'cincin',tugas:'Turunkan lift sampai rata dengan teras perawatan.',
      buka:[
        {oleh:'tera',kata:'Teras perawatan ada di bawah cincin. Mesin kubah teleskop ada di sana.'},
        {oleh:'kila',rasa:'heran',kata:'Modulnya tinggal satu dan besar sekali. Kalau dia istirahat, liftnya turun sampai mana, ya?'}
      ],
      soal:bervarian(angka,turun),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Pas rata! Modul besar itu dibuka dulu, baru kita ambil seperlunya.'}]},
    {jenis:'cerita',id:'tutup',tempat:'teras',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kita sampai di teras. Lihat, itu mesin pembuka kubahnya.'},
      {oleh:'tera',rasa:'heran',kata:'Gerbangnya seperti terpasang di jalur yang keliru. Ayo kita periksa satu per satu.'}
    ]}
  ]
}
