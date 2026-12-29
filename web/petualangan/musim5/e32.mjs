// E32 · Satu irama untuk dua pompa. FPB: membelah semua kotak sekaligus. KPK: dua jarum yang saling mengejar.
import {wadah,bervarian} from '../logika.mjs'

const fpb=(a,b)=>b?fpb(b,a%b):a
const pembagi=[2,3,5],warna={2:'biru',3:'jingga',5:'ungu'}
const sekat=Object.fromEntries([2,2,2,3,3,5].map((nilai,i)=>['sekat'+(i+1),
  {rupa:'papan',nilai,warna:warna[nilai],label:'bagi '+nilai,nama:'sekat pembagi '+nilai}]))

// Setiap sekat membelah semua kotak yang ada, jadi banyak kotak adalah hasil kali sekat di meja.
const kotak=({mur,cincin})=>{
  const terbanyak=fpb(mur,cincin),banyak=r=>r.isi('meja').reduce((n,id)=>n*r.benda(id).nilai,1)
  const hitung=r=>{
    const n=banyak(r)
    return {kotak:n,belah:r.isi('meja').map(id=>r.benda(id).nilai),tiap:{mur:Math.floor(mur/n),cincin:Math.floor(cincin/n)},baki:{mur:mur%n,cincin:cincin%n}}
  }
  const perlu=f=>{let k=0;for(let n=terbanyak;n%f===0;n/=f)k++;return k}
  const isi=({mur,cincin},sambung)=>[mur&&`${mur} mur`,cincin&&`${cincin} cincin`].filter(Boolean).join(sambung)
  return wadah({
    benda:sekat,
    wadah:{
      rak:{nama:'rak sekat',muat:6},
      meja:{nama:'celah meja servis',muat:3,terima:(b,r)=>banyak(r)*b.nilai<=20||'Mejanya hanya muat dua puluh kotak.'}
    },
    letak:{rak:Object.keys(sekat)},
    baca:hitung,
    beres:r=>hitung(r).kotak===terbanyak,
    umpan(r){
      const {kotak:n,tiap,baki}=hitung(r)
      if(n===terbanyak)return {nada:'pas',kata:`${n} kotak. Tiap kotak berisi ${isi(tiap,' dan ')}.`}
      if(baki.mur||baki.cincin)return {nada:'lebih',kata:`Ada ${isi(baki,' dan ')} yang tidak kebagian dan jatuh ke baki.`}
      if(n===1)return {nada:'kurang',kata:'Semua barang kembali ke satu kotak besar.'}
      return {nada:'maju',kata:`${n} kotak, isinya sama. Bakinya kosong. Rak servis masih punya banyak tempat.`}
    },
    langkah(r){
      const ada=f=>r.isi('meja').filter(id=>r.benda(id).nilai===f)
      const lebih=pembagi.find(f=>ada(f).length>perlu(f)),kurang=pembagi.find(f=>ada(f).length<perlu(f))
      return lebih?{jenis:'pindah',benda:ada(lebih).at(-1),ke:'rak'}
        :{jenis:'pindah',benda:r.isi('rak').find(id=>r.benda(id).nilai===kurang),ke:'meja'}
    },
    petunjuk(r){
      const {tiap,baki}=hitung(r)
      return baki.mur||baki.cincin
        ?['Barang apa yang jatuh ke baki?','Ada sekat yang tidak bisa membagi semuanya sampai habis.','Lihat, sekat ini kita lepas.']
        :['Apakah isi satu kotak masih bisa dibelah rata?',`Satu kotak berisi ${isi(tiap,' dan ')}. Angka berapa yang membagi keduanya?`,'Lihat, seperti ini.']
    }
  })
}

// Satu klik roda = satu kali nyala. Lampu temu menyala di setiap menit yang sudah ditandai kedua pompa.
const irama=({selang})=>{
  const [a,b]=selang,temu=a*b/fpb(a,b),roda=['pompa1','pompa2']
  const hitung=r=>{
    const menit=roda.map((id,i)=>r.alat(id)*selang[i])
    return {menit,sudut:menit.map(p=>({p,q:60})),tanda:roda.map((id,i)=>Array.from({length:r.alat(id)},(_,n)=>(n+1)*selang[i])),
      lampu:Array.from({length:Math.floor(Math.min(...menit)/temu)},(_,n)=>(n+1)*temu)}
  }
  return wadah({
    alat:Object.fromEntries(roda.map((id,i)=>[id,{rupa:'roda',min:0,max:Math.floor(60/selang[i]),
      nama:`roda pompa ${i?'kedua':'pertama'}, tiap ${selang[i]} menit`,mentok:'Lingkaran jamnya sampai di sini.'}])),
    baca:hitung,
    beres:r=>hitung(r).menit.every(m=>m===temu),
    umpan(r){
      const {menit:[m,n],lampu}=hitung(r)
      if(m===n&&m===temu)return {nada:'pas',kata:`Menit ${m}. Kedua pompa menyala bersama!`}
      if(!m&&!n)return {nada:'kurang',kata:'Keduanya di menit nol. Itu saat mereka berangkat.'}
      if(lampu.length)return {nada:'lebih',kata:'Lampu temu sudah menyala lebih awal, di belakang jarum.'}
      return {nada:'maju',kata:`Pompa pertama di menit ${m}, pompa kedua di menit ${n}. Belum bertemu.`}
    },
    langkah(r){
      const {menit:[m,n]}=hitung(r)
      const [alat,arah]=m>temu?[0,-1]:n>temu?[1,-1]:[m<=n&&m<temu?0:1,1]
      return {jenis:'putar',alat:roda[alat],nilai:r.alat(roda[alat])+arah}
    },
    petunjuk(r){
      const {lampu}=hitung(r)
      return lampu.length
        ?['Lampu temu yang pertama menyala di menit berapa?','Jarum yang terlalu jauh bisa diputar mundur.','Lihat, seperti ini.']
        :['Jarum mana yang tertinggal?',`Pompa pertama melompat ${a} menit. Pompa kedua melompat ${b} menit.`,'Lihat, yang tertinggal maju satu lompatan.']
    }
  })
}

export default {
  id:'E32',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'bengkel',kata:[
      {oleh:'tera',kata:'Kedua pompa berdebu. Setiap dudukan di galeri perlu satu kotak servis.'},
      {oleh:'lipat',rasa:'heran',kata:'Mur dan cincinnya masih campur di satu kotak besar.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Kita bagi supaya semua kotak isinya sama.'}
    ]},
    {jenis:'coba',id:'kotak',tempat:'bengkel',tugas:'Buat kotak servis yang isinya sama, sebanyak mungkin.',
      buka:[{oleh:'guru',kata:'Satu sekat membelah semua kotak sekaligus. Barang yang tidak kebagian jatuh ke baki.'}],
      soal:bervarian([{mur:24,cincin:36},{mur:32,cincin:40},{mur:30,cincin:45}],kotak),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Bakinya kosong, dan setiap kotak sama isinya.'},
        {oleh:'tera',kata:'Isinya tidak bisa dibelah rata lagi. Jumlah kotak terbanyak ini namanya FPB.'}
      ]},
    {jenis:'jelajah',ke:'galeri',kata:'Antar kotak servisnya ke galeri pompa.'},
    {jenis:'coba',id:'irama',tempat:'galeri',tugas:'Temukan menit pertama ketika kedua pompa menyala bersama lagi.',
      buka:[
        {oleh:'tera',kata:'Di menit nol keduanya menyala bersama. Sesudah itu masing-masing punya irama sendiri.'},
        {oleh:'guru',kata:'Satu klik roda menandai satu kali nyala. Lampu temu menyala di menit yang ditandai keduanya.'}
      ],
      soal:bervarian([{selang:[6,8]},{selang:[9,12]},{selang:[6,10]}],irama),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Dorongannya jadi satu. Kuat sekali!'},
        {oleh:'tera',kata:'Pertemuan pertama sesudah berangkat itu namanya KPK. Menit nol tidak dihitung.'}
      ]},
    {jenis:'tanda',tempat:'galeri'},
    {jenis:'cerita',id:'tutup',tempat:'galeri',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, dua pompa sekarang seirama.'},
      {oleh:'lipat',rasa:'tenang',kata:'Mereka tidak perlu jadi sama. Cukup tahu kapan harus bertemu.'},
      {oleh:'tera',rasa:'cemas',kata:'Airnya sudah sampai ke kincir. Tetapi lihat, rodanya bolong!'}
    ]}
  ]
}
