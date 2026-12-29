// E11 · Gudang seratus gulung. Puluhan, satuan, membandingkan bilangan dua angka, dan seratus sebagai satu kelompok.
import {wadah,bervarian} from '../logika.mjs'

const deret=(rupa,n,nilai)=>Object.fromEntries(Array.from({length:n},(_,i)=>[rupa+(i+1),{rupa,nilai,nama:rupa==='ikat'?'ikat 10 gulung':'gulung pita'}]))
const lepas=(r,w)=>r.isi(w).filter(id=>r.benda(id).rupa==='gulung')
const ikatan=(r,w)=>r.isi(w).filter(id=>r.benda(id).rupa==='ikat')
// Gulung lepas berjalan beriringan: menarik satu gulung ikut membawa semua yang di belakangnya.
// Slot dari jari diabaikan supaya barisannya rapat, dan kemasan hanya bisa dibuka di atas meja.
const beriringan=(soal,meja)=>({...soal,aksi(s,a){
  const asal=soal.pembaca(s),dari=asal.di(a?.benda)
  if(a?.jenis==='buka'&&dari&&!meja.includes(dari))return {tolak:'Turunkan dulu ke meja, baru ikatannya bisa dibuka.'}
  if(a?.jenis!=='pindah')return soal.aksi(s,a)
  const h=soal.aksi(s,{...a,slot:undefined})
  if(!h.state||asal.benda(a.benda).rupa!=='gulung')return h
  const r=soal.pembaca(h.state),isi=lepas(asal,dari),pakai=new Set(r.isi(a.ke).map(r.slot)),{muat}=soal.susunan().wadah[a.ke]
  let slot=0
  for(const benda of isi.slice(isi.indexOf(a.benda)+1)){
    while(pakai.has(slot))slot++
    if(slot>=muat)break
    h.state.b[benda]=[a.ke,slot]
    h.kejadian.push({jenis:'pindah',benda,dari,ke:a.ke,slot:slot++})
  }
  return h
}})

// Rak satuan punya sembilan tempat. Gulung kesepuluh tumpah, jadi mengikat sepuluh terasa perlu.
const rapikan=({ikat:p,gulung:q})=>{
  const jumlah=p*10+q,puluhan=Math.floor(jumlah/10),satuan=jumlah%10
  const beres=r=>r.banyak('puluhan')===puluhan&&r.banyak('satuan')===satuan
  return beriringan(wadah({
    benda:{...deret('ikat',p,10),...deret('gulung',q,1)},
    wadah:{
      meja:{nama:'meja kemas',muat:60},
      puluhan:{nama:'rak puluhan',muat:10,terima:b=>b.rupa==='ikat'||'Gulung lepas menggelinding turun. Rak ini untuk ikat.'},
      satuan:{nama:'rak satuan',muat:60,terima:b=>b.rupa==='gulung'||'Ikat ini terlalu lebar untuk rak satuan.'}
    },
    letak:{meja:[...Object.keys(deret('ikat',p)),...Object.keys(deret('gulung',q))]},
    kemas:[{dari:'gulung',banyak:10,jadi:'ikat',di:['meja','satuan'],nama:'ikat 10 gulung'}],
    baca(r){
      const naik=r.banyak('puluhan'),ada=lepas(r,'satuan').length
      return {jumlah,rakPuluhan:naik,rakSatuan:ada,tumpah:Math.max(0,ada-9),tertata:naik*10+ada,
        meja:{ikat:ikatan(r,'meja').length,gulung:lepas(r,'meja').length},label:{puluhan:`${naik} ikat`,satuan:`${ada} gulung`}}
    },
    beres,
    umpan(r,kejadian){
      const [k={}]=kejadian,ada=lepas(r,'satuan').length
      if(beres(r))return {nada:'pas',kata:`${puluhan} ikat dan ${satuan} gulung. Semuanya ${jumlah} gulung!`}
      if(k.jenis==='kemas')return {nada:'maju',kata:'Sreeet! 10 gulung terikat menjadi 1 ikat.'}
      if(k.jenis==='buka')return {nada:'kurang',kata:'Ikatannya terbuka. Isinya tetap 10 gulung.'}
      if(k.ke==='puluhan')return {nada:'maju',kata:`Rak puluhan naik satu lantai. Isinya ${r.banyak('puluhan')} ikat.`}
      if(k.ke==='meja')return {nada:'kurang',kata:'Kembali ke meja. Raknya turun lagi.'}
      return ada>9?{nada:'lebih',kata:'Rak satuan tumpah! Tempatnya hanya 9.'}:{nada:'maju',kata:`Rak satuan naik. Isinya ${ada} gulung.`}
    },
    langkah(r){
      const penuh=['meja','satuan'].find(w=>lepas(r,w).length>=10),[sisa]=lepas(r,'meja'),ikat=[...ikatan(r,'meja'),...ikatan(r,'satuan')][0]
      return penuh?{jenis:'kemas',wadah:penuh}:sisa?{jenis:'pindah',benda:sisa,ke:'satuan'}:ikat?{jenis:'pindah',benda:ikat,ke:'puluhan'}:null
    },
    petunjuk:r=>[
      ...(['meja','satuan'].some(w=>lepas(r,w).length>=10)?['Apakah gulung lepasnya cukup untuk satu ikat?','Satu ikat berisi 10 gulung. Hitung yang masih lepas.']
        :lepas(r,'meja').length?['Gulung yang masih lepas cocok di rak mana?','Rak satuan punya 9 tempat kecil.']
        :['Ikat yang tersisa cocok di rak mana?','Setiap lantai rak puluhan muat satu ikat.']),
      'Lihat, seperti ini.'
    ]
  }),['meja','satuan'])
}

// Isi peti mengangkat lift: satu lantai untuk tiap ikat, satu anak tangga untuk tiap gulung lepas.
const antar=({peti})=>{
  const lift=['pendek','sedang','panjang'],pintu=[...peti].sort((a,b)=>a-b)
  const benda=Object.fromEntries(peti.map((n,i)=>['peti'+n,{rupa:'peti',nilai:n,label:String(n),puluhan:Math.floor(n/10),satuan:n%10,warna:['merah','kuning','hijau'][i],nama:'peti '+n}]))
  const lihat=r=>lift.map((w,i)=>{
    const [id]=r.isi(w),n=id?benda[id].nilai:0
    return {lift:w,pintu:pintu[i],benda:id||null,isi:n,lantai:Math.floor(n/10),anak:n%10,selisih:id?n-pintu[i]:null}
  })
  const beres=r=>lihat(r).every(l=>l.selisih===0)
  return wadah({
    benda,
    wadah:{dermaga:{nama:'lantai muat',muat:3},...Object.fromEntries(lift.map(w=>[w,{nama:'lift '+w,muat:1,tukar:true}]))},
    letak:{dermaga:Object.keys(benda)},
    baca:r=>({lift:lihat(r),terbuka:lihat(r).filter(l=>l.selisih===0).length}),
    beres,
    umpan(r,kejadian){
      const l=lihat(r)[lift.indexOf(kejadian[0]?.ke)]
      if(beres(r))return {nada:'pas',kata:'Ting, ting, ting! Semua pintu lift terbuka.'}
      if(!l)return {nada:'kurang',kata:'Petinya turun lagi. Liftnya kosong.'}
      if(l.selisih<0)return {nada:'kurang',kata:`Lift ${l.lift} berhenti di bawah pintunya.`}
      if(l.selisih>0)return {nada:'lebih',kata:`Lift ${l.lift} melewati pintunya dan membentur atap.`}
      return {nada:'maju',kata:`Ting! Lift ${l.lift} berhenti tepat di depan pintu.`}
    },
    langkah(r){
      const i=lift.findIndex((w,i)=>r.di('peti'+pintu[i])!==w)
      return i<0?null:{jenis:'pindah',benda:'peti'+pintu[i],ke:lift[i]}
    },
    petunjuk:r=>[
      ...(lihat(r).some(l=>l.selisih)?['Mengapa pintu lift ini belum terbuka?','Bandingkan isi petinya dengan peti yang lain.']
        :['Peti mana yang isinya paling banyak?','Bandingkan ikatnya dulu, baru gulung lepasnya.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Kait lift hanya memegang satu barang, jadi semua gulung harus menjadi satu bal.
const angkat=({seratus:{ikat:p,gulung:q,kereta:k}})=>{
  const isi={alas:[...Object.keys(deret('ikat',p)),...Object.keys(deret('gulung',q))],kereta:Object.keys(deret('gulung',q+k)).slice(q)},tempat=['alas','kereta']
  const bal=r=>r.luar().find(id=>r.benda(id).rupa==='bal'),jumlah=p*10+q+k
  return beriringan(wadah({
    benda:{...deret('ikat',p,10),...deret('gulung',q+k,1)},
    wadah:{alas:{nama:'alas kemas',muat:40},kereta:{nama:'kereta dorong',muat:20},kait:{nama:'kait lift',muat:1}},
    letak:isi,
    kemas:[{dari:'gulung',banyak:10,jadi:'ikat',di:tempat,nama:'ikat 10 gulung'},{dari:'ikat',banyak:10,jadi:'bal',di:tempat,nama:'bal 100 gulung',label:'100'}],
    baca:r=>({jumlah,ikat:tempat.flatMap(w=>ikatan(r,w)).length,gulung:tempat.flatMap(w=>lepas(r,w)).length,bal:bal(r)||null,terangkat:r.jumlah('kait'),tertinggal:jumlah-r.jumlah('kait')}),
    beres:r=>r.jumlah('kait')===jumlah,
    umpan(r,kejadian){
      const [k={}]=kejadian,naik=r.jumlah('kait')
      if(naik===jumlah)return {nada:'pas',kata:`Satu bal berisi ${jumlah} gulung. Semuanya terangkat!`}
      if(k.jenis==='kemas')return {nada:'maju',kata:r.benda(k.jadi).rupa==='bal'?'Bruk! 10 ikat menjadi 1 bal besar.':'Sreeet! 10 gulung terikat menjadi 1 ikat.'}
      if(k.jenis==='buka')return {nada:'kurang',kata:'Ikatannya terbuka. Isinya tetap sama banyak.'}
      if(k.ke==='kait')return {nada:'kurang',kata:`Liftnya mau naik, tapi ${jumlah-naik} gulung masih tertinggal.`}
      if(k.dari==='kait')return {nada:'kurang',kata:'Barangnya turun lagi dari kait.'}
      return [...tempat,'kait'].filter(w=>r.banyak(w)).length>1?{nada:'kurang',kata:'Barangnya masih terpisah-pisah.'}:{nada:'maju',kata:'Semuanya berkumpul di satu tempat.'}
    },
    langkah(r){
      const [naik]=r.isi('kait'),besar=bal(r),penuh=tempat.find(w=>lepas(r,w).length>=10||ikatan(r,w).length>=10)
      // Mengemas lebih dulu, karena ikatan yang terbuka bisa memenuhi alas.
      if(penuh)return {jenis:'kemas',wadah:penuh}
      if(naik&&naik!==besar)return {jenis:'pindah',benda:naik,ke:'alas'}
      return besar?{jenis:'pindah',benda:besar,ke:'kait'}:{jenis:'pindah',benda:lepas(r,'kereta')[0]||ikatan(r,'kereta')[0],ke:'alas'}
    },
    petunjuk:r=>[
      ...(bal(r)?['Semua gulung sudah menjadi satu. Lalu bagaimana?','Lihat kait lift yang masih kosong.']
        :tempat.some(w=>lepas(r,w).length>=10||ikatan(r,w).length>=10)?['Apa yang jumlahnya sudah 10?','Pengikat bisa mengikat 10 gulung. Bisa juga 10 ikat.']
        :['Mengapa pengikatnya belum bisa dipakai?','Lihat gulung di alas dan di kereta dorong.']),
      'Lihat, seperti ini.'
    ]
  }),tempat)
}

export const angka=[
  {ikat:3,gulung:17,peti:[74,47,70],seratus:{ikat:9,gulung:0,kereta:10}},
  {ikat:1,gulung:23,peti:[39,36,63],seratus:{ikat:8,gulung:14,kereta:6}},
  {ikat:5,gulung:14,peti:[90,98,89],seratus:{ikat:9,gulung:6,kereta:4}}
]

export default {
  id:'E11',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'pelabuhan',kata:[
      {oleh:'lipat',rasa:'senang',kata:'Assalamu’alaikum, Pelabuhan! Wah, gulungnya berserakan di mana-mana.'},
      {oleh:'kila',rasa:'semangat',kata:'Aku hitung, ya. Satu, dua, tiga, empat...'},
      {oleh:'kila',rasa:'malu',kata:'Aduh, aku lupa sampai mana.'},
      {oleh:'tera',rasa:'tenang',kata:'Kita ikat supaya mudah dihitung. Bismillah.'}
    ]},
    {jenis:'coba',id:'rapikan',tempat:'pelabuhan',tugas:'Rapikan semua gulung ke rak puluhan dan rak satuan.',
      buka:[
        {oleh:'guru',kata:'Pengikat ini mengemas 10 gulung menjadi 1 ikat.'},
        {oleh:'guru',kata:'Ikat masuk ke rak puluhan. Gulung lepas masuk ke rak satuan.'}
      ],
      soal:bervarian(angka,rapikan),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Sekarang sekali lihat saja, aku langsung tahu banyaknya!'}]},
    {jenis:'jelajah',ke:'lift',kata:'Peti-peti sudah menunggu di depan lift.'},
    {jenis:'coba',id:'antar',tempat:'lift',tugas:'Pilih lift yang cocok untuk setiap peti.',
      buka:[
        {oleh:'guru',kata:'Isi peti mengangkat lift. Satu ikat mengangkatnya satu lantai.'},
        {oleh:'guru',kata:'Satu gulung lepas mengangkatnya satu anak tangga kecil saja.'}
      ],
      soal:bervarian(angka,antar),
      tutup:[{oleh:'tera',rasa:'heran',kata:'Angkanya mirip, tapi tempatnya berbeda. Isinya jadi berbeda jauh!'}]},
    {jenis:'coba',id:'angkat',tempat:'lift',tugas:'Angkat semua gulung terakhir dalam satu kali naik.',
      buka:[
        {oleh:'guru',kata:'Kait lift ini hanya bisa memegang satu barang.'},
        {oleh:'kila',rasa:'tenang',kata:'Ini titipan untuk menara. Jangan ada yang tercecer, ya.'}
      ],
      soal:bervarian(angka,angkat),
      tutup:[{oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, seratus gulung sampai dengan utuh.'}]},
    {jenis:'tanda',tempat:'lift'},
    {jenis:'cerita',id:'tutup',tempat:'lift',kata:[
      {oleh:'guru',kata:'Syuuut. Selembar kertas melayang dari peti yang paling penuh.'},
      {oleh:'tera',rasa:'heran',kata:'Isinya, “Kita masih butuh pita untuk celah terakhir!”'},
      {oleh:'kila',rasa:'semangat',kata:'Pitanya dijual di bazar. Ayo ke sana, insya Allah sempat!'}
    ]}
  ]
}
