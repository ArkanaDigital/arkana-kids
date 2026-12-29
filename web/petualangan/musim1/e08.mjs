// E08 · Penggulung yang lapar. Menjumlah sampai 20 dengan memenuhi sepuluh lebih dulu.
import {wadah,bervarian} from '../logika.mjs'

const deret=(awalan,n,sifat)=>Object.fromEntries(Array.from({length:n},(_,i)=>[awalan+(i+1),{rupa:'sel',nilai:1,nama:'sel energi',...sifat}]))
// Sel bergandengan seperti kereta: menarik satu sel ikut membawa semua yang di belakangnya.
// Slot dari jari diabaikan supaya barisannya selalu rapat dan urut.
const bergandengan=soal=>({...soal,aksi(s,a){
  if(a?.jenis!=='pindah')return soal.aksi(s,a)
  const h=soal.aksi(s,{...a,slot:undefined})
  if(!h.state)return h
  const asal=soal.pembaca(s),r=soal.pembaca(h.state),dari=asal.di(a.benda),isi=asal.isi(dari)
  for(const benda of isi.slice(isi.indexOf(a.benda)+1)){
    const slot=r.kosong(a.ke)
    if(slot<0)break
    h.state.b[benda]=[a.ke,slot]
    h.kejadian.push({jenis:'pindah',benda,dari,ke:a.ke,slot})
  }
  return h
}})

// Roda pertama hanya berputar kalau isinya tepat sepuluh. Sel yang berlebih menonjol dan mengganjalnya.
const penuhi=({roda:n,baki:m})=>{
  const tetap=deret('tetap',n,{warna:'kuning'}),bebas=deret('sel',m,{warna:'biru'})
  const satu=r=>n+r.banyak('roda1')
  return bergandengan(wadah({
    benda:{...tetap,...bebas},
    wadah:{
      baki:{nama:'baki sel',muat:m},
      tetap:{nama:'sel yang sudah terpasang',muat:n,kunci:()=>'Sel ini sudah terpasang kuat.'},
      roda1:{nama:'roda pertama',muat:m},
      roda2:{nama:'roda kedua',muat:10}
    },
    letak:{tetap:Object.keys(tetap),baki:Object.keys(bebas)},
    baca(r){
      const isi=satu(r)
      return {roda1:isi,roda2:r.banyak('roda2'),lubang:Math.max(0,10-isi),menonjol:r.isi('roda1').slice(10-n),
        putar1:isi===10,putar2:isi===10&&r.banyak('roda2')>0,sisa:r.banyak('baki'),jumlah:n+m}
    },
    beres:r=>satu(r)===10&&!r.banyak('baki'),
    umpan(r,kejadian){
      const isi=satu(r),ke=kejadian[0]?.ke
      if(isi===10&&!r.banyak('baki'))return {nada:'pas',kata:'Roda pertama penuh. Roda kedua ikut berputar!'}
      if(isi>10)return {nada:'lebih',kata:`Rodanya tersangkut. Ada ${isi-10} sel yang menonjol keluar.`}
      if(ke==='baki')return {nada:'kurang',kata:'Selnya pulang ke baki. Lampunya padam lagi.'}
      if(ke==='roda2')return isi===10?{nada:'maju',kata:'Roda kedua ikut berputar. Masih ada sel di baki.'}:{nada:'kurang',kata:'Selnya masuk, tapi roda kedua diam saja.'}
      return {nada:'maju',kata:isi===10?'Klik! Roda pertama penuh dan mulai berputar.':`${isi} lampu menyala. Masih ada lubang yang gelap.`}
    },
    langkah(r){
      const kurang=10-satu(r),dari=r.banyak('baki')?'baki':'roda2'
      if(kurang<0)return {jenis:'pindah',benda:r.isi('roda1').at(kurang),ke:'roda2'}
      if(kurang)return {jenis:'pindah',benda:r.isi(dari).at(-Math.min(kurang,r.banyak(dari))),ke:'roda1'}
      return r.banyak('baki')?{jenis:'pindah',benda:r.isi('baki')[0],ke:'roda2'}:null
    },
    petunjuk(r){
      const isi=satu(r)
      return [
        ...(isi>10?['Mengapa roda pertama tersangkut?','Lihat sel yang menonjol di luar lubang.']
          :isi<10?['Berapa lubang yang masih gelap di roda pertama?','Tarik satu sel. Yang di belakangnya ikut.']
          :['Roda pertama sudah penuh. Ke mana sel yang tersisa?','Lihat lubang di roda kedua.']),
        'Lihat, seperti ini.'
      ]
    }
  }))
}

// Potongan cincin tidak bisa dibelah, jadi anak mencari dua potongan yang bersama-sama menutup satu roda.
const bulatkan=({potongan})=>{
  const benda=Object.fromEntries(potongan.map((n,i)=>['potongan'+(i+1),
    {rupa:'busur',nilai:n,panjang:n,label:String(n),warna:['merah','kuning','hijau'][i],nama:`potongan ${n} lampu`}]))
  const semua=Object.keys(benda),lain={kiri:'kanan',kanan:'kiri'}
  const sepuluh=semua.filter(a=>semua.some(b=>b!==a&&benda[a].nilai+benda[b].nilai===10))
  const lihat=(r,w)=>{
    let isi=0
    const susun=r.isi(w).map(id=>{const mulai=isi;isi+=benda[id].nilai;return {benda:id,mulai,panjang:benda[id].nilai}})
    return {isi,celah:Math.max(0,10-isi),lebih:Math.max(0,isi-10),putar:isi===10,susun}
  }
  const beres=r=>!r.banyak('rak')&&['kiri','kanan'].some(w=>r.jumlah(w)===10)
  return wadah({
    benda,
    wadah:{rak:{nama:'rak potongan',muat:3},kiri:{nama:'roda kiri',muat:3},kanan:{nama:'roda kanan',muat:3}},
    letak:{rak:semua},
    baca:r=>({kiri:lihat(r,'kiri'),kanan:lihat(r,'kanan'),jumlah:r.jumlah('kiri')+r.jumlah('kanan')}),
    beres,
    umpan(r,kejadian){
      const ke=kejadian[0]?.ke,isi=ke==='rak'?0:r.jumlah(ke)
      if(beres(r))return {nada:'pas',kata:'Satu roda bulat penuh. Sisanya mengisi roda sebelah!'}
      if(!isi)return {nada:'kurang',kata:'Potongannya kembali ke rak.'}
      if(isi>10)return {nada:'lebih',kata:'Potongannya bertumpuk. Roda itu tidak bisa berputar.'}
      if(isi===10)return {nada:'maju',kata:'Klik! Rodanya bulat dan berputar.'}
      return r.banyak('rak')?{nada:'maju',kata:`${isi} lampu menyala. Rodanya belum bulat.`}
        :{nada:'kurang',kata:'Kedua roda belum bulat. Mesinnya masih diam.'}
    },
    langkah(r){
      const tujuan=w=>id=>sepuluh.includes(id)?w:lain[w]
      const salah=w=>semua.filter(id=>r.di(id)!==tujuan(w)(id))
      const w=salah('kanan').length<salah('kiri').length?'kanan':'kiri',[id]=salah(w)
      return id?{jenis:'pindah',benda:id,ke:tujuan(w)(id)}:null
    },
    petunjuk:r=>[
      ...(['kiri','kanan'].some(w=>r.jumlah(w)>10)?['Mengapa potongannya bertumpuk?','Satu roda hanya punya tempat untuk 10 lampu.']
        :['Dua potongan mana yang bisa menutup satu roda?','Lihat celahnya. Cari potongan yang sama panjang.']),
      'Lihat, seperti ini.'
    ]
  })
}

export const angka=[{roda:8,baki:7,potongan:[6,8,4]},{roda:9,baki:5,potongan:[5,7,3]},{roda:7,baki:6,potongan:[2,9,8]}]

export default {
  id:'E08',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'bengkel',kata:[
      {oleh:'guru',kata:'Kruk, kruk, kruk. Suara apa itu dari dalam bengkel?'},
      {oleh:'lipat',rasa:'heran',kata:'Itu penggulung pita. Kedengarannya seperti perut lapar!'},
      {oleh:'tera',rasa:'tenang',kata:'Ada sel energi di baki. Tapi kecil-kecil.'},
      {oleh:'kila',rasa:'heran',kata:'Untuk roda sebesar itu? Bismillah, kita coba dulu.'}
    ]},
    {jenis:'jelajah',ke:'penggulung',kata:'Ajak Kila ke roda penggulung.'},
    {jenis:'coba',id:'penuhi',tempat:'penggulung',tugas:'Putar kedua roda penggulung dengan sel energi.',
      buka:[
        {oleh:'guru',kata:'Setiap roda punya 10 lubang. Roda kedua menunggu roda pertama penuh.'},
        {oleh:'guru',kata:'Sel di baki bergandengan. Tarik satu, yang di belakangnya ikut.'}
      ],
      soal:bervarian(angka,penuhi),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Lho! Selnya dibagi, tapi malah dua roda yang berputar.'},
        {oleh:'tera',rasa:'senang',kata:'Tidak ada yang hilang. Hanya pindah tempat.'}
      ]},
    {jenis:'jelajah',ke:'bengkel',kata:'Mesin pita di sebelah juga masih diam. Ayo lihat.'},
    {jenis:'coba',id:'bulatkan',tempat:'bengkel',tugas:'Pasang semua potongan cincin sampai mesin pita berputar.',
      buka:[
        {oleh:'guru',kata:'Satu roda baru bulat kalau berisi 10 lampu.'},
        {oleh:'tera',rasa:'heran',kata:'Potongan ini keras, tidak bisa dibelah. Pilih yang cocok, ya.'}
      ],
      soal:bervarian(angka,bulatkan),
      tutup:[{oleh:'guru',kata:'Srrrt, srrrt! Dua gulung pita biru keluar dari mesin.'}]},
    {jenis:'tanda',tempat:'bengkel'},
    {jenis:'jelajah',ke:'gudang',kata:'Bantu Lipat membawa pita ke gudang.'},
    {jenis:'cerita',id:'tutup',tempat:'gudang',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, pitanya jadi! Ternyata yang kecil-kecil bisa menolong.'},
      {oleh:'lipat',rasa:'heran',kata:'Lho, catatan kaitnya terlepas dari rak.'},
      {oleh:'tera',rasa:'cemas',kata:'Berarti kaitnya harus dihitung lagi.'},
      {oleh:'kila',rasa:'semangat',kata:'Kita hitung bersama, insya Allah cepat selesai.'}
    ]}
  ]
}
