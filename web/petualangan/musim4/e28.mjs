// E28 · Jendela yang sama terang. Pecahan senilai sebagai bagian yang sama dari bingkai yang sama besar.
import {wadah,bervarian} from '../logika.mjs'

/**
 * Jendela kiri macet pada pecahan contoh. Di jendela kanan anak memilih cakram lalu menggeser kipas penutupnya.
 * Cakram kecil hanya menutup 9/16 bingkai, jadi cahayanya selalu lolos walaupun pecahannya senilai.
 */
const terang=({contoh:[n,d],sektor})=>{
  const cakram=[...sektor.map(s=>({id:'cakram'+s,sektor:s})),{id:'cakramKecil',sektor:sektor[1],kecil:true}]
  const pasang=r=>r.isi('bingkai')[0],pelat=id=>'pelat'+id.slice(6)
  const tertutup=(r,id=pasang(r))=>{
    if(!id)return [0,1]
    const b=r.benda(id),t=r.alat(pelat(id))
    return b.kecil?[t*9,b.sektor*16]:[t,b.sektor]
  }
  const banding=r=>{const [a,b]=tertutup(r);return Math.sign(a*d-n*b)}
  const bisa=b=>!b.kecil&&b.sektor*n%d===0
  const langkah=r=>{
    const id=pasang(r)
    if(!id||!bisa(r.benda(id)))return {jenis:'pindah',benda:cakram.find(bisa).id,ke:'bingkai',slot:0}
    return banding(r)?{jenis:'putar',alat:pelat(id),nilai:r.benda(id).sektor*n/d}:null
  }
  return wadah({
    benda:Object.fromEntries(cakram.map(({id,...c})=>[id,{rupa:'cakram',corak:c.sektor+(c.kecil?'k':''),...c,nama:`cakram${c.kecil?' kecil':''} ${c.sektor} bagian`}])),
    wadah:{bingkai:{nama:'bingkai jendela kanan',muat:1,tukar:true},rak:{nama:'rak cakram',muat:cakram.length}},
    letak:{bingkai:[cakram[0].id],rak:cakram.slice(1).map(c=>c.id)},
    alat:{
      ...Object.fromEntries(cakram.map(c=>[pelat(c.id),{rupa:'geser',nama:`kipas penutup ${c.sektor} bagian`,min:0,max:c.sektor,
        mentok:'Kipas penutupnya sudah sampai ujung.',kunci:r=>pasang(r)===c.id?'':'Pasang dulu cakramnya di bingkai.'}])),
      arah:{rupa:'roda',nama:'putaran cakram',min:0,max:11,kunci:r=>pasang(r)?'':'Bingkainya masih kosong.'}
    },
    baca(r){
      const id=pasang(r),b=id&&r.benda(id),[a,p]=tertutup(r)
      return {kiri:{tutup:n,sektor:d},kanan:id?{cakram:id,sektor:b.sektor,tutup:r.alat(pelat(id)),kecil:!!b.kecil,arah:r.alat('arah')*30}:null,
        terangKiri:1-n/d,terangKanan:1-a/p,banding:banding(r),besarKecil:9/16}
    },
    beres:r=>!banding(r),langkah,
    umpan(r,kejadian){
      const id=pasang(r),beda=banding(r)
      if(!beda)return {nada:'pas',kata:'Kedua lantai sama terang. Garis baginya berbeda, bagian yang tertutup sama besar.'}
      if(!id)return {nada:'kurang',kata:'Bingkai kanan kosong. Semua cahaya masuk.'}
      if(r.benda(id).kecil)return {nada:'kurang',kata:'Cakram ini lebih kecil dari bingkainya. Cahaya lolos lewat tepinya.'}
      if(kejadian.some(k=>k.alat==='arah'))return {nada:'maju',kata:'Cakramnya berputar, tetapi terang lantainya tidak berubah.'}
      return beda<0?{nada:'kurang',kata:'Lantai kanan masih lebih terang daripada lantai kiri.'}:{nada:'lebih',kata:'Lantai kanan sekarang lebih redup daripada lantai kiri.'}
    },
    petunjuk:r=>langkah(r)?.jenis==='pindah'
      ?['Bisakah cakram ini dibuat sama terang dengan jendela kiri?','Cocokkan garis baginya dengan tepi penutup di jendela kiri.','Lihat, kita coba cakram yang lain.']
      :['Lantai mana yang masih lebih terang?','Bandingkan luas yang tertutup di kedua jendela, bukan banyak potongannya.','Lihat, kipas penutupnya bergeser.']
  })
}

/** Lebar setiap ruas di antara garis yang masih terpasang. */
const ruas=(panjang,garis)=>[...garis,panjang].map((x,i)=>x-(garis[i-1]??0))
const rata=d=>d.every(x=>x===d[0])
const fpb=(a,b)=>b?fpb(b,a%b):a

// Peta kaca beralur. Bilah pembagi diangkat satu per satu, sedangkan arsirannya menempel di kaca.
const garis=({baris,kolom,arsir})=>{
  const tegak=Array.from({length:kolom-1},(_,i)=>'tegak'+(i+1)),datar=Array.from({length:baris-1},(_,i)=>'datar'+(i+1))
  const perlu=datar.map((_,i)=>i).filter(i=>(i+1)%fpb(arsir,baris)===0)
  const alur=(r,w)=>r.isi(w).map(id=>r.slot(id)+1)
  const ukur=r=>{
    const t=alur(r,'tegak'),h=alur(r,'datar'),lebar=ruas(kolom,t),tebal=ruas(baris,h)
    const campur=!h.includes(arsir),sama=rata(lebar)&&rata(tebal),bagian=lebar.length*tebal.length
    const terarsir=lebar.length*(h.filter(x=>x<=arsir).length)
    return {tegak:t,datar:h,lebar,tebal,campur,sama,terbaca:!campur&&sama,terarsir,bagian,sederhana:!campur&&sama&&fpb(terarsir,bagian)===1}
  }
  const langkah=r=>{
    if(ukur(r).sederhana)return null
    if(r.banyak('tegak'))return {jenis:'pindah',benda:r.isi('tegak')[0],ke:'baki'}
    const hilang=perlu.find(i=>!r.pada('datar',i)),lebih=r.isi('datar').find(id=>!perlu.includes(r.slot(id)))
    if(hilang===undefined)return {jenis:'pindah',benda:lebih,ke:'baki'}
    return {jenis:'pindah',benda:lebih||r.isi('baki').find(id=>r.benda(id).arah==='datar'),ke:'datar',slot:hilang}
  }
  const bilah=(id,arah)=>[id,{rupa:'bilahKaca',corak:arah,arah,nama:'bilah '+arah}]
  const soal=wadah({
    benda:Object.fromEntries([...tegak.map(id=>bilah(id,'tegak')),...datar.map(id=>bilah(id,'datar'))]),
    wadah:{
      tegak:{nama:'alur tegak',muat:kolom-1,terima:b=>b.arah==='tegak'||'Bilah ini terlalu panjang untuk alur tegak.'},
      datar:{nama:'alur datar',muat:baris-1,terima:b=>b.arah==='datar'||'Bilah ini tidak cocok di alur datar.'},
      baki:{nama:'baki bilah',muat:baris+kolom-2}
    },
    letak:{tegak,datar},
    baca(r){const u=ukur(r);return {...u,petak:baris*kolom,petakArsir:kolom*arsir,pecahan:u.terbaca?`${u.terarsir}/${u.bagian}`:''}},
    beres:r=>ukur(r).sederhana,langkah,
    umpan(r,kejadian){
      const u=ukur(r)
      if(u.campur)return {nada:'kurang',kata:'Ada bagian yang sebagian terarsir dan sebagian polos.'}
      if(!u.sama)return {nada:perlu.every(i=>r.pada('datar',i))?'maju':'kurang',kata:kejadian.some(k=>k.ke==='baki')
        ?'Bagian yang bertetangga menyatu. Ukurannya sekarang berbeda dari yang lain.':'Garisnya terpasang. Ukuran bagiannya belum sama.'}
      return u.sederhana?{nada:'pas',kata:`Luas arsirannya tetap. Sekarang terbaca ${u.terarsir} dari ${u.bagian} bagian.`}
        :{nada:'maju',kata:`Semua bagian sama besar. Terbaca ${u.terarsir} dari ${u.bagian}, luas arsirannya tetap.`}
    },
    petunjuk(r){
      const u=ukur(r),pasang=langkah(r)?.ke!=='baki'
      if(u.campur)return ['Bagian mana yang arsirannya bercampur?','Lihat batas antara yang terarsir dan yang polos.',pasang?'Lihat, bilahnya kembali ke alur.':'Lihat, bilah ini diangkat.']
      if(!u.sama)return ['Bagian mana yang ukurannya berbeda sendiri?','Bandingkan jarak antara satu garis dan garis berikutnya.',pasang?'Lihat, bilahnya pindah alur.':'Lihat, bilah ini diangkat.']
      return ['Garis mana lagi yang bisa dilepas?','Bagian yang bertetangga boleh menyatu, asal semuanya tetap sama besar.','Lihat, bilah ini diangkat.']
    }
  })
  return {...soal,mungkin(s){
    const r=soal.pembaca(s),slot=r.luar().flatMap(id=>{
      const w=r.benda(id).arah
      return Array.from({length:w==='tegak'?kolom-1:baris-1},(_,i)=>i).filter(i=>!r.pada(w,i)).map(i=>({jenis:'pindah',benda:id,ke:w,slot:i}))
    })
    return [...r.luar().filter(id=>r.di(id)!=='baki').map(id=>({jenis:'pindah',benda:id,ke:'baki'})),...slot]
  }}
}

const jendela=[{contoh:[2,3],sektor:[4,6,9]},{contoh:[3,4],sektor:[6,8,12]},{contoh:[3,5],sektor:[6,10,15]}]
const kaca=[{baris:6,kolom:3,arsir:4},{baris:8,kolom:2,arsir:6},{baris:10,kolom:2,arsir:4}]

export default {
  id:'E28',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'jendela',kata:[
      {oleh:'tera',kata:'Cahaya dari dua jendela ini jatuh ke lantai. Lantai kanan jauh lebih silau.'},
      {oleh:'kila',rasa:'heran',kata:'Kalau terangnya rata, mungkin ada yang kelihatan di lantai. Bismillah, kita coba.'}
    ]},
    {jenis:'coba',id:'terang',tempat:'jendela',tugas:'Buat lantai kanan sama terang dengan lantai kiri.',
      buka:[
        {oleh:'tera',kata:'Penutup jendela kiri macet, jadi kita pakai sebagai contoh. Bingkai kedua jendela sama besar.'},
        {oleh:'kila',rasa:'semangat',kata:'Cakramnya terbagi macam-macam. Mana yang bisa menyamai jendela kiri?'}
      ],
      soal:bervarian(jendela,terang),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Potongannya lebih kecil dan lebih banyak, tetapi bagian yang tertutup sama besar!'}]},
    {jenis:'tanda',tempat:'jendela'},
    {jenis:'jelajah',ke:'meja',kata:'Ada peta kaca di meja pembesar. Ajak Kila ke sana.'},
    {jenis:'coba',id:'garis',tempat:'meja',tugas:'Lepas garis sebanyak mungkin, asal semua bagian tetap sama besar.',
      buka:[
        {oleh:'tera',kata:'Peta lantai ini penuh garis sampai susah dibaca. Bilah pembaginya bisa diangkat satu per satu.'},
        {oleh:'kila',rasa:'heran',kata:'Kalau garisnya berkurang, apakah bagian yang terarsir ikut berkurang?'}
      ],
      soal:bervarian(kaca,garis),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Arsirannya tidak berubah sedikit pun. Cara membacanya saja yang jadi lebih sederhana.'}]},
    {jenis:'cerita',id:'tutup',tempat:'fondasi',kata:[
      {oleh:'tera',rasa:'heran',kata:'Lihat lantainya! Ada jejak fondasi teleskop. Tadi tidak kelihatan karena silau.'},
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah. Kadang yang kita cari sudah ada di depan, hanya perlu dilihat lebih teliti.'}
    ]}
  ]
}
