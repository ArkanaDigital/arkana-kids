// E37 · Jejak sebelum badai. Membalik tiga operasi, lalu menguji hasilnya dengan berjalan maju.
import {wadah,bervarian,urutkan} from '../logika.mjs'

const lawan={'+':'−','−':'+','×':'÷','÷':'×'}
const sebut={'+':'tambah','−':'kurang','×':'kali','÷':'bagi'}
const olah=(n,[t,k])=>t==='+'?n+k:t==='−'?n-k:t==='×'?n*k:n/k
const balik=([t,k])=>[lawan[t],k]
const nama=([t,k])=>`${sebut[t]} ${k}`
/** Kosong kalau hasilnya butir cahaya utuh. Selain itu, alasan mesinnya menolak. */
const macet=(n,m,maks,penuh)=>{
  const h=olah(n,m)
  return !Number.isInteger(h)?`Isinya ${n}, tidak bisa dibagi ${m[1]} sama rata.`:h<0?`Isinya ${n}, tidak cukup untuk diambil ${m[1]}.`:h>maks?penuh:''
}
/** Alirkan nilai lewat mesin berurutan. Berhenti di soket kosong atau di mesin yang tidak sanggup mengolahnya. */
const alirkan=(n,mesin,maks,penuh)=>{
  const titik=[n]
  for(const [i,m] of mesin.entries()){
    const sebab=m?macet(titik.at(-1),m,maks,penuh):''
    if(!m||sebab)return {titik,henti:i,sebab}
    titik.push(olah(titik.at(-1),m))
  }
  return {titik,henti:null,sebab:''}
}

// Kapsul dimasukkan ke mesin mana saja, searah atau berlawanan arah dengan tuas. Mesin yang sama dengan
// arah sebaliknya membatalkan langkah terakhir, jadi anak bisa menemukan sendiri arti kebalikan.
const perekam=({posisi:[mesin,awal]})=>{
  const ids=mesin.map((_,i)=>'mesin'+(i+1)),maks=240,penuh='Cahayanya terlalu banyak. Kapsulnya tidak muat.'
  const asli=alirkan(awal,mesin,maks).titik,akhir=asli.at(-1)
  const jejak=r=>r.alat('jejak'),nilai=r=>jejak(r).at(-1)?.nilai??akhir
  const uji=r=>r.di('sinyal')==='gerbang'?alirkan(nilai(r),mesin,maks,penuh):null
  const cocok=u=>!!u&&u.henti===null&&u.titik.at(-1)===akhir
  const dasar=wadah({
    benda:{sinyal:{rupa:'kapsul',nama:'kapsul sinyal',warna:'biru'}},
    wadah:{
      baki:{nama:'baki perekam',muat:1},
      ...Object.fromEntries(ids.map((id,i)=>[id,{nama:'mesin '+nama(mesin[i]),muat:1}])),
      gerbang:{nama:'gerbang jalur maju',muat:1}
    },
    letak:{baki:['sinyal']},
    alat:{arah:{rupa:'tuas',nama:'tuas arah ketiga mesin',min:0,max:1}},
    tekan:{ulang:{rupa:'tombol',nama:'kembali ke rekaman',jalan(r,s){
      if(!jejak(r).length&&r.di('sinyal')==='baki')return 'Kapsulnya masih berisi rekaman awal.'
      s.a.jejak=[]
      s.b.sinyal=['baki',0]
      return [{jenis:'ulang',nilai:akhir}]
    }}},
    baca(r){
      const u=uji(r)
      return {nilai:nilai(r),akhir,maks,asli,jejak:jejak(r),uji:u,jarak:u&&u.henti===null?Math.abs(u.titik.at(-1)-akhir):null,mundur:!!r.alat('arah'),
        mesin:mesin.map((m,i)=>({id:ids[i],maju:m.join(''),mundur:balik(m).join('')})),papan:[`Titik akhir ${akhir}`]}
    },
    beres:r=>cocok(uji(r)),
    umpan(r,kejadian){
      const u=uji(r),k=kejadian.find(k=>k.jenis==='olah'),n=u?.titik.at(-1)
      if(cocok(u))return {nada:'pas',kata:`Dua jejak bertemu di titik ${akhir}!`}
      if(u?.sebab)return {nada:'kurang',kata:`Jejak barunya tersangkut di mesin ${nama(mesin[u.henti])}. ${u.sebab}`}
      if(u)return {nada:n>akhir?'lebih':'kurang',kata:`Jejak barunya berhenti di ${n}, rekamannya di ${akhir}. Keduanya berjauhan.`}
      if(k)return {nada:k.batal?'kurang':'maju',kata:k.batal?`Mesin yang sama berputar balik. Isinya kembali ${k.keluar}.`:`Masuk ${k.masuk}, keluar ${k.keluar}.`}
      if(kejadian[0]?.jenis==='putar')return {nada:'maju',kata:r.alat('arah')?'Panah di ketiga mesin berbalik ke belakang.':'Panah di ketiga mesin kembali ke depan.'}
      return {nada:'kurang',kata:`Kapsulnya kembali ke baki. Isinya ${nilai(r)}.`}
    },
    langkah(r){
      const k=asli.indexOf(nilai(r))
      if(!k)return {jenis:'pindah',benda:'sinyal',ke:'gerbang'}
      if(k<0)return {jenis:'tekan',alat:'ulang'}
      return r.alat('arah')?{jenis:'pindah',benda:'sinyal',ke:ids[k-1]}:{jenis:'putar',alat:'arah',nilai:1}
    },
    petunjuk(r){
      const k=asli.indexOf(nilai(r))
      if(!k)return ['Dari mana kita tahu titik ini benar?','Gerbang menjalankan kapsul ini maju, lewat ketiga mesin.','Kita uji di gerbang. Lihat, seperti ini.']
      if(k<0)return ['Mesin yang kamu buka tadi, apakah memang yang terakhir dilewati sinyal?','Bandingkan langkahmu dengan panah di atas mesin.','Kita kembali ke rekaman dulu. Lihat.']
      return ['Mesin mana yang paling akhir mengubah isi kapsul ini?','Ikuti panahnya dari kiri. Mesin mana yang ada di ujung?','Kita mulai dari ujung itu. Lihat, seperti ini.']
    }
  })
  return {
    ...dasar,
    awal(){const s=dasar.awal();s.a.jejak=[];return s},
    pembaca(s){const r=dasar.pembaca(s);return {...r,benda:id=>({...r.benda(id),label:String(nilai(r))})}},
    aksi(s,a){
      const h=dasar.aksi(s,a),i=a?.jenis==='pindah'?ids.indexOf(a.ke):-1
      if(!h.state||i<0)return h
      const r=dasar.pembaca(s),mundur=!!r.alat('arah'),m=mundur?balik(mesin[i]):mesin[i],masuk=nilai(r),alasan=macet(masuk,m,maks,penuh)
      if(alasan)return {tolak:alasan}
      const t=h.state,keluar=olah(masuk,m),lalu=jejak(r).at(-1),batal=lalu?.mesin===a.ke&&lalu.mundur!==mundur
      if(batal)t.a.jejak.pop()
      else t.a.jejak.push({mesin:a.ke,mundur,nilai:keluar})
      t.b.sinyal=['baki',0]
      return {state:t,kejadian:[...h.kejadian,{jenis:'olah',mesin:a.ke,mundur,batal,masuk,keluar},{jenis:'pindah',benda:'sinyal',dari:a.ke,ke:'baki',slot:0}]}
    }
  }
}

// Mesinnya tersumbat, jadi anak merakit sendiri jalan baliknya. Nilainya arah dalam derajat: setiap modul
// memutar berkas cahaya, dan berkas uji menunjuk ke tempat lain kalau susunannya keliru.
const anjungan=({arah:[mesin,awal]})=>{
  const b=mesin.map(balik),maks=360,penuh='Putarannya lebih dari satu lingkaran.'
  const asli=alirkan(awal,mesin,maks).titik,akhir=asli.at(-1)
  const modul=Object.fromEntries([mesin[1],b[0],mesin[2],b[2],mesin[0],b[1]].map((m,i)=>['modul'+(i+1),m])),ids=Object.keys(modul)
  const benar=[...b].reverse().map(m=>ids.find(id=>modul[id].join()===m.join()))
  const alir=r=>alirkan(akhir,[0,1,2].map(i=>modul[r.pada('jalur',i)]),maks,penuh)
  const ujung=r=>alir(r).titik[3]
  const uji=r=>r.alat('uji')===undefined?null:alirkan(r.alat('uji'),mesin,maks,penuh)
  return wadah({
    benda:Object.fromEntries(ids.map(id=>[id,{rupa:'modul',warna:'×÷'.includes(modul[id][0])?'ungu':'hijau',label:modul[id].join(''),nama:'modul '+nama(modul[id])}])),
    wadah:{rak:{nama:'rak modul',muat:6},jalur:{nama:'jalan balik',muat:3,tukar:true}},
    letak:{rak:ids},
    tekan:{uji:{rupa:'tombol',nama:'jalankan maju',jalan(r,s){
      const x=alir(r)
      if(x.henti!==null)return x.sebab||'Cahayanya belum sampai ke ujung. Masih ada soket yang kosong.'
      s.a.uji=x.titik[3]
      return [{jenis:'uji',dari:x.titik[3]}]
    }}},
    baca(r){
      const u=uji(r)
      return {alir:alir(r),akhir,maks,asli,uji:u,jarak:u&&u.henti===null?Math.abs(u.titik[3]-akhir):null,berlaku:!!u&&ujung(r)===r.alat('uji'),
        mesin:mesin.map(m=>m.join('')),papan:[`Arah akhir ${akhir} derajat`]}
    },
    beres:r=>r.alat('uji')===awal&&ujung(r)===awal,
    umpan(r,kejadian){
      const x=alir(r),n=x.titik.at(-1)
      if(kejadian[0]?.jenis==='tekan'){
        const u=uji(r),m=u.titik.at(-1)
        if(u.sebab)return {nada:'kurang',kata:`Berkas ujinya tersangkut di mesin ${nama(mesin[u.henti])}. ${u.sebab}`}
        return m===akhir?{nada:'pas',kata:'Kedua berkas menunjuk arah yang sama!'}:{nada:m>akhir?'lebih':'kurang',kata:`Berkas ujinya berhenti di ${m} derajat, rekamannya di ${akhir}. Keduanya berpencar.`}
      }
      if(x.sebab)return {nada:'kurang',kata:'Cahayanya tersangkut. '+x.sebab}
      if(x.henti===null)return {nada:'maju',kata:`Cahayanya sampai ke ujung dan menunjuk ${n} derajat. Benarkah di sana?`}
      return {nada:x.henti?'maju':'kurang',kata:x.henti?`Berkasnya berputar ke ${n} derajat, lalu berhenti di soket kosong.`:'Soket yang paling dekat rekaman masih kosong.'}
    },
    langkah:r=>(ujung(r)===awal?null:urutkan(r,'jalur',benar))||{jenis:'tekan',alat:'uji'},
    petunjuk(r){
      if(ujung(r)===awal)return ['Apakah arah ini sudah pasti benar?','Rekamannya bisa dibandingkan kalau berkas ini dijalankan maju.','Kita uji dulu. Lihat, seperti ini.']
      if(alir(r).sebab)return ['Mengapa cahayanya tidak bisa lewat di sana?','Lihat isi yang masuk ke modul itu.','Kita ganti modulnya. Lihat, seperti ini.']
      return ['Apa yang paling akhir terjadi pada sinyal ini, dan apa lawannya?','Soket di dekat rekaman bekerja paling dulu. Mesin mana yang harus ia batalkan?','Lihat, seperti ini.']
    }
  })
}

const angka=[
  {posisi:[[['+',8],['×',3],['−',6]],12],arah:[[['×',4],['−',12],['÷',2]],18]},
  {posisi:[[['−',4],['×',5],['+',10]],16],arah:[[['÷',3],['+',15],['×',2]],15]},
  {posisi:[[['+',15],['÷',3],['×',4]],21],arah:[[['×',5],['+',30],['÷',3]],12]}
]

export default {
  id:'E37',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'haluan',kata:[
      {oleh:'guru',kata:'Badai debu bintang memadamkan enam mercusuar. Kila, Tera, dan Lipat sudah menyalakan semuanya kembali.'},
      {oleh:'guru',kata:'Tinggal satu surat, untuk yang paling akhir pulang. Dan di peta, titik ketujuh terus bergerak.'},
      {oleh:'tera',rasa:'malu',kata:'Setiap Lipat berbelok, titik itu ikut berbelok. Aku kompas, tetapi aku tidak tahu sebabnya.'},
      {oleh:'kila',rasa:'tenang',kata:'Belum tahu itu tidak apa-apa. Bismillah, kita cari buktinya.'}
    ]},
    {jenis:'jelajah',ke:'perekam',kata:'Di atas batu itu ada perekam sinyal tua. Ajak Kila ke sana.'},
    {jenis:'coba',id:'mundur',tempat:'perekam',tugas:'Cari titik berangkat sinyal, lalu buktikan di gerbang jalur maju.',
      buka:[
        {oleh:'tera',kata:'Waktu badai, ada kapal mengirim sinyal. Perekam ini cuma menyimpan titik akhirnya, sesudah melewati tiga mesin.'},
        {oleh:'guru',kata:'Seret kapsul sinyal ke mesin. Tuasnya membalik arah ketiga mesin sekaligus.'},
        {oleh:'kila',rasa:'heran',kata:'Kalau kita mau kembali ke awal, mesin mana yang dibuka lebih dulu?'}
      ],
      soal:bervarian(angka,perekam),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Dua jejaknya jadi satu. Dari sanalah kapal itu berangkat!'},
        {oleh:'tera',rasa:'semangat',kata:'Yang dikerjakan paling akhir, dibuka paling dulu. Seperti melepas sepatu dan kaus kaki.'}
      ]},
    {jenis:'jelajah',ke:'anjungan',kata:'Sekarang kita perlu arahnya. Ajak Kila naik ke anjungan.'},
    {jenis:'coba',id:'arah',tempat:'anjungan',tugas:'Rakit jalan balik untuk sinyal arah, lalu jalankan maju.',
      buka:[
        {oleh:'kila',rasa:'heran',kata:'Mesin yang ini tersumbat debu. Tidak mau diputar ke belakang.'},
        {oleh:'tera',kata:'Kalau begitu kita rakit sendiri. Modul mana yang membatalkan pekerjaan tiap mesin?'}
      ],
      soal:bervarian(angka,anjungan),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Lihat di ujung berkas itu. Ada lampu kecil, berkedip pelan.'},
        {oleh:'tera',rasa:'cemas',kata:'Kapal pengangkut. Badai sudah lama reda, dan dia masih di luar sana.'}
      ]},
    {jenis:'tanda',tempat:'anjungan'},
    {jenis:'cerita',id:'tutup',tempat:'haluan',kata:[
      {oleh:'kila',rasa:'tenang',kata:'Alhamdulillah, dia ketemu. Tetapi ketemu saja belum berarti pulang.'},
      {oleh:'lipat',rasa:'malu',kata:'Aku mau langsung menjemputnya. Hanya saja, badai merobek layar surya di kedua sayapku.'},
      {oleh:'kila',rasa:'tenang',kata:'Kamu sudah mengantar kami sejauh ini. Sekarang biar kami yang merawatmu.'}
    ]}
  ]
}
