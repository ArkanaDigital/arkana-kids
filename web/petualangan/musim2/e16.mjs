// E16 · Panel di atap kereta. Perkalian sebagai baris, lalu susunan yang diputar, lalu baris yang disatukan.
import {wadah,bervarian} from '../logika.mjs'
import {antrean,dorong} from './e13.mjs'

const deret=n=>Array.from({length:n},(_,i)=>i),relAtap=n=>deret(n).map(i=>'rel'+(i+1))
const panel=n=>Object.fromEntries(deret(n).map(i=>['panel'+(i+1),{rupa:'panel',nilai:1,nama:'panel surya'}]))
const tulis=(b,k)=>[deret(b).map(()=>k).join(' + ')+' = '+b*k,`${b} × ${k} = ${b*k}`]

// Tiap rel punya `kolom` penjepit dan sedikit ujung yang tidak berpenjepit. Panel di ujung itu berkibar.
const susun=({baris,kolom})=>{
  const rel=relAtap(baris),benda=panel(baris*kolom+4),isi=r=>rel.map(w=>r.banyak(w)),beres=r=>isi(r).every(n=>n===kolom)
  const langkah=r=>{
    const lebih=rel.find(w=>r.banyak(w)>kolom),kurang=rel.find(w=>r.banyak(w)<kolom)
    if(lebih)return dorong(r,lebih,r.banyak(lebih)-kolom,'tumpukan')
    return kurang?dorong(r,'tumpukan',kolom-r.banyak(kurang),kurang):null
  }
  return antrean({
    benda,
    wadah:{...Object.fromEntries(rel.map((w,i)=>[w,{nama:'rel atap '+(i+1),muat:kolom+2}])),tumpukan:{nama:'tumpukan panel'}},
    letak:{tumpukan:Object.keys(benda)},
    baca:r=>({isi:isi(r),garis:isi(r).map(n=>n===kolom),berkibar:isi(r).map(n=>Math.max(0,n-kolom)),
      jumlah:isi(r).reduce((x,y)=>x+y,0),tulis:beres(r)?tulis(baris,kolom):[]}),
    beres,
    umpan(r,[e={}]){
      if(beres(r))return {nada:'pas',kata:tulis(baris,kolom)[0]+'. Semua garis listrik menyala!'}
      if(e.ke==='tumpukan')return {nada:'kurang',kata:'Panelnya kembali ke tumpukan.'}
      const n=r.banyak(e.ke)
      if(n>kolom)return {nada:'lebih',kata:'Panel di ujung rel berkibar. Ia tidak kebagian penjepit.'}
      return {nada:'maju',kata:n===kolom?'Satu baris penuh. Garis listriknya menyala!':'Masih ada penjepit kosong di rel itu.'}
    },
    langkah,
    petunjuk:r=>[
      ...(rel.some(w=>r.banyak(w)>kolom)?['Panel mana yang berkibar kena angin?','Lihat ujung rel yang tidak punya penjepit.']
        :['Berapa panel yang muat di satu rel?','Hitung penjepit di rel yang garisnya masih gelap.']),
      'Lihat, kudorong seperti ini.'
    ]
  })
}

// Derek membawa satu rangka utuh. Panelnya menempel di rangka, jadi memutar tidak menambah atau mengurangi.
const derek=({baris:B,kolom:K,lubang})=>{
  const tegak=r=>r.alat('putaran')%180!==0,ukuran=r=>tegak(r)?[K,B]:[B,K]
  const cocok=(r,i=r.alat('posisi'))=>ukuran(r).every((n,j)=>n===lubang[i][j])
  const tuju=lubang.findIndex(([b,k])=>b===K&&k===B)
  // Letak tiap panel sesudah diputar, dibaca dari atas: [baris,kolom].
  const petak=r=>deret(B*K).map(i=>{
    const b=Math.floor(i/K),k=i%K
    return {0:[b,k],90:[k,B-1-b],180:[B-1-b,K-1-k]}[(r.alat('putaran')+360)%360]||[K-1-k,b]
  })
  const kunci=r=>r.alat('turun')?'Rangkanya sedang di bawah. Naikkan dulu tuasnya.':''
  const beres=r=>!!r.alat('turun')&&cocok(r)
  const langkah=r=>r.alat('turun')?{jenis:'putar',alat:'turun',nilai:0}
    :r.alat('posisi')!==tuju?{jenis:'putar',alat:'posisi',nilai:tuju}
    :cocok(r)?{jenis:'putar',alat:'turun',nilai:1}:{jenis:'putar',alat:'putaran',nilai:r.alat('putaran')<0?-90:90}
  return wadah({
    alat:{
      posisi:{rupa:'geser',nama:'penggeser derek',min:0,max:lubang.length-1,awal:1,kunci},
      putaran:{rupa:'roda',nama:'roda pemutar rangka',min:-180,max:180,langkah:90,awal:0,kunci},
      turun:{rupa:'tuas',nama:'tuas derek',min:0,max:1}
    },
    baca(r){
      const [b,k]=ukuran(r),[lb,lk]=lubang[r.alat('posisi')],tutup=Math.min(b,lb)*Math.min(k,lk)
      return {tampak:[b,k],jumlah:B*K,petak:petak(r),posisi:r.alat('posisi'),putaran:r.alat('putaran'),turun:!!r.alat('turun'),
        cocok:cocok(r),tutup,celah:lb*lk-tutup,tersangkut:B*K-tutup,tulis:beres(r)?tulis(b,k):[]}
    },
    beres,
    umpan(r,[e={}]){
      const [b,k]=ukuran(r)
      if(beres(r))return {nada:'pas',kata:tulis(b,k)[1]+'. Rangkanya masuk rapat!'}
      if(e.alat==='putaran')return {nada:'maju',kata:`Rangkanya berputar. Sekarang ada ${b} baris, tiap baris ${k} panel.`}
      if(e.alat==='posisi')return {nada:'maju',kata:'Dereknya bergeser ke atas lubang lain.'}
      return r.alat('turun')?{nada:'lebih',kata:'Rangkanya tersangkut di pinggir. Sebagian lubang masih menganga.'}:{nada:'maju',kata:'Rangkanya terangkat lagi.'}
    },
    langkah,
    petunjuk:r=>r.alat('turun')?['Bagian mana dari rangka yang tersangkut?','Bandingkan barisnya dengan lubang, lalu bandingkan kolomnya.','Lihat, tuasnya dinaikkan dulu.']
      :r.alat('posisi')!==tuju?['Lubang mana yang bentuknya bisa ditutup rangka ini?','Hitung baris dan kolom lubangnya. Rangkanya boleh diputar.','Lihat, dereknya digeser begini.']
      :cocok(r)?['Rangka dan lubangnya sudah sebentuk?','Lihat tuas di samping derek.','Lihat, tuasnya ditarik begini.']
      :['Lubangnya sudah di bawah rangka. Arahnya sudah cocok?','Baris bisa menjadi kolom kalau rodanya diputar.','Lihat, rodanya diputar begini.']
  })
}

// Gerbong kedua hanya punya beberapa kabel. Baris tanpa kabel dilebur ke baris lain sampai semuanya sama terang.
const sambung=({deretan:[n,K],kabel})=>{
  const rel=relAtap(n),benda=panel(n*K),bagian=n*K/kabel,ids=Object.keys(benda)
  const isi=r=>rel.map(w=>r.banyak(w)),mau=i=>i<kabel?bagian:0,beres=r=>isi(r).every((x,i)=>x===mau(i))
  const langkah=r=>{
    const x=isi(r),dari=x.findLastIndex((k,i)=>k>mau(i)),ke=x.findIndex((k,i)=>k<mau(i))
    return dari<0||ke<0?null:dorong(r,rel[dari],Math.min(x[dari]-mau(dari),mau(ke)-x[ke]),rel[ke])
  }
  return antrean({
    benda,
    wadah:Object.fromEntries(rel.map((w,i)=>[w,{nama:i<kabel?'rel berkabel '+(i+1):'rel tanpa kabel '+(i+1-kabel),muat:10}])),
    letak:Object.fromEntries(rel.map((w,i)=>[w,ids.slice(i*K,i*K+K)])),
    baca:r=>({isi:isi(r),kabel,terang:isi(r).slice(0,kabel),gelap:isi(r).slice(kabel).reduce((x,y)=>x+y,0),tulis:beres(r)?tulis(kabel,bagian):[]}),
    beres,
    umpan(r,[e={}]){
      const x=isi(r),i=rel.indexOf(e.ke)
      if(beres(r))return {nada:'pas',kata:tulis(kabel,bagian)[1]+'. Semua kabel sama terang!'}
      if(i>=kabel)return {nada:'kurang',kata:'Rel itu tidak punya kabel. Panelnya tidak menyala.'}
      if(x[i]>bagian)return {nada:'lebih',kata:'Kabel itu paling terang. Kabel yang lain redup.'}
      return x.slice(kabel).some(Boolean)?{nada:'maju',kata:'Kabelnya makin terang. Masih ada panel tanpa kabel.'}:{nada:'kurang',kata:'Semua panel tersambung, tapi terangnya belum sama.'}
    },
    langkah,
    petunjuk:r=>[
      ...(isi(r).slice(kabel).some(Boolean)?['Panel mana yang belum tersambung kabel?','Lihat baris yang gelap. Panelnya boleh pindah ke baris lain.']
        :['Kabel mana yang paling terang, dan mana yang paling redup?','Hitung panel di tiap kabel. Yang banyak bisa berbagi.']),
      'Lihat, kudorong seperti ini.'
    ]
  })
}

const daftar=[
  {baris:4,kolom:6,lubang:[[3,8],[5,5],[6,4]],deretan:[6,4],kabel:3},
  {baris:5,kolom:3,lubang:[[3,5],[4,4],[6,3]],deretan:[5,3],kabel:3},
  {baris:3,kolom:6,lubang:[[6,3],[4,4],[2,9]],deretan:[6,3],kabel:3}
]

export default {
  id:'E16',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'atap',kata:[
      {oleh:'lipat',rasa:'cemas',kata:'Persediaan sel kita menipis. Kereta ini perlu tenaga dari atapnya sendiri.'},
      {oleh:'tera',rasa:'tenang',kata:'Satu matahari cukup untuk semua panel, asal panelnya tersusun rapi.'},
      {oleh:'kila',rasa:'heran',kata:'Bismillah, kita susun. Kalau susunannya kuputar, jumlahnya berubah tidak, ya?'}
    ]},
    {jenis:'coba',id:'susun',tempat:'atap',tugas:'Penuhi setiap rel atap dengan panel.',
      buka:[
        {oleh:'guru',kata:'Baris yang semua penjepitnya terisi menyalakan satu garis listrik.'},
        {oleh:'lipat',rasa:'tenang',kata:'Anginnya kencang. Panel yang tidak terjepit akan berkibar.'}
      ],
      soal:bervarian(daftar,susun),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Setiap baris isinya sama. Aku tinggal menghitung barisnya.'}
      ]},
    {jenis:'jelajah',ke:'derek',kata:'Kita ke derek. Atap di sana berlubang.'},
    {jenis:'coba',id:'derek',tempat:'derek',tugas:'Turunkan rangka panel ke lubang yang pas.',
      buka:[
        {oleh:'guru',kata:'Geser dereknya, putar rangkanya, lalu tarik tuasnya.'},
        {oleh:'kila',rasa:'semangat',kata:'Ada roda pemutarnya! Sekarang pertanyaanku bisa dicoba.'}
      ],
      soal:bervarian(daftar,derek),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Barisnya jadi kolom, kolomnya jadi baris. Panelnya masih yang itu juga!'},
        {oleh:'tera',rasa:'senang',kata:'Diputar ke mana pun, jumlahnya tetap. Sudah kuhitung dua kali.'}
      ]},
    {jenis:'jelajah',ke:'gerbong',kata:'Sekarang sambungkan tenaganya ke gerbong kedua.'},
    {jenis:'coba',id:'sambung',tempat:'gerbong',tugas:'Pakai semua panel supaya setiap kabel sama terang.',
      buka:[
        {oleh:'lipat',rasa:'heran',kata:'Kabel gerbong kedua lebih sedikit. Baris tanpa kabel tidak ikut menyala.'},
        {oleh:'guru',kata:'Panel boleh pindah dari satu baris ke baris lain.'}
      ],
      soal:bervarian(daftar,sambung),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Terangnya rata. Tidak ada kabel yang memikul terlalu berat.'}
      ]},
    {jenis:'tanda',tempat:'gerbong'},
    {jenis:'cerita',id:'tutup',tempat:'gerbong',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, keretanya mendapat tenaga dari cahaya matahari!'},
      {oleh:'tera',rasa:'semangat',kata:'Kapsul cadangannya juga terisi. Empat stasiun kecil sedang menunggunya.'},
      {oleh:'lipat',rasa:'tenang',kata:'Empat-empatnya harus kebagian. Insya Allah kita antar.'}
    ]}
  ]
}
