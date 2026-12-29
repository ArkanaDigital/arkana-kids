// E09 · Kait yang pergi bersama angkutan. Sisa, selisih, dan memeriksa pengurangan dengan penjumlahan.
import {wadah,bervarian} from '../logika.mjs'

const deret=(awalan,n)=>Object.fromEntries(Array.from({length:n},(_,i)=>[awalan+(i+1),{rupa:'kait',nilai:1,nama:'kait'}]))
// Kait di rel meluncur beriringan: menarik satu kait ikut membawa semua yang di belakangnya.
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

// Rel atas berisi sepuluh, sisanya di rel bawah. Mengambil lebih dari isi rel bawah berarti turun lewat sepuluh.
const muat=({kait:n,pesanan})=>{
  const kait=deret('kait',n),semua=Object.keys(kait),asal={atas:10,bawah:n-10},rel=Object.keys(asal)
  return bergandengan(wadah({
    benda:kait,
    wadah:{atas:{nama:'rel atas',muat:10},bawah:{nama:'rel bawah',muat:10},gerobak:{nama:'gerobak',muat:10}},
    letak:{atas:semua.slice(0,10),bawah:semua.slice(10)},
    tekan:{tuas:{rupa:'tuas',nama:'tuas gerobak',jalan(r,s){
      const muatan=r.banyak('gerobak')
      if(muatan===pesanan)s.a.berangkat=1
      return [{jenis:muatan===pesanan?'berangkat':'tertahan',muatan,pesanan}]
    }}},
    baca:r=>({mula:n,rak:r.banyak('atas')+r.banyak('bawah'),gerobak:r.banyak('gerobak'),miring:Math.max(0,r.banyak('gerobak')-pesanan),
      bayangan:Object.fromEntries(rel.map(w=>[w,Math.max(0,asal[w]-r.banyak(w))])),berangkat:!!r.alat('berangkat')}),
    beres:r=>!!r.alat('berangkat'),
    umpan(r,kejadian){
      const ada=r.banyak('gerobak'),[k={}]=kejadian
      if(r.alat('berangkat'))return {nada:'pas',kata:'Ting! Palangnya terbuka. Gerobaknya berangkat.'}
      if(ada>pesanan)return {nada:'lebih',kata:k.jenis==='tekan'?'Gerobaknya terlalu berat. Rodanya tidak bergerak.':'Gerobaknya miring. Muatannya terlalu berat.'}
      if(k.jenis==='tekan')return {nada:'kurang',kata:'Palangnya tetap tertutup. Masih ada tempat pesanan yang kosong.'}
      if(k.ke!=='gerobak')return {nada:'kurang',kata:k.dari==='gerobak'?'Kaitnya pulang. Bayangan di rak terisi lagi.':'Kaitnya pindah rel. Isi raknya tetap sama banyak.'}
      return {nada:'maju',kata:`Sekarang ada ${ada} kait di gerobak.`}
    },
    langkah(r){
      const beda=pesanan-r.banyak('gerobak'),longgar=r.banyak('atas')<=r.banyak('bawah')?'atas':'bawah',dari=r.banyak('bawah')?'bawah':'atas'
      if(beda<0)return {jenis:'pindah',benda:r.isi('gerobak').at(beda),ke:longgar}
      if(beda)return {jenis:'pindah',benda:r.isi(dari).at(-Math.min(beda,r.banyak(dari))),ke:'gerobak'}
      return r.alat('berangkat')?null:{jenis:'tekan',alat:'tuas'}
    },
    petunjuk(r){
      const beda=pesanan-r.banyak('gerobak')
      return [
        ...(beda<0?['Mengapa gerobaknya miring?','Bandingkan kait di gerobak dengan papan pesanan.']
          :beda?['Berapa kait yang tertulis di papan pesanan?','Tarik satu kait. Yang di belakangnya ikut meluncur.']
          :['Muatannya sudah sama dengan papan pesanan?','Lihat tuas di samping gerobak.']),
        'Lihat, seperti ini.'
      ]
    }
  }))
}

// Ritsleting menggandengkan kait satu lawan satu. Yang tidak kebagian pasangan adalah selisihnya.
const selisih=({kait:n,pesanan,rakKedua:m})=>{
  const satu=deret('kait',n-pesanan),dua=deret('pasang',m),beda=n-pesanan-m
  const pasang=r=>Math.min(r.alat('ritsleting'),r.banyak('rak1'),m)
  return bergandengan(wadah({
    benda:{...satu,...dua},
    wadah:{
      rak1:{nama:'rak pertama',muat:n-pesanan},
      rak2:{nama:'rak kedua',muat:m,kunci:()=>'Kait di rak kedua sudah terpasang kuat.'},
      jembatan:{nama:'ujung jembatan',muat:6,terima:(b,r,id)=>r.isi('rak1').indexOf(id)>=pasang(r)||'Kait ini bergandengan erat. Buka dulu ritsletingnya.'}
    },
    letak:{rak1:Object.keys(satu),rak2:Object.keys(dua)},
    alat:{ritsleting:{rupa:'geser',nama:'ritsleting',min:0,max:m,awal:0}},
    baca:r=>({rak1:r.banyak('rak1'),rak2:m,jembatan:r.banyak('jembatan'),pasang:pasang(r),
      sendiri1:r.isi('rak1').slice(pasang(r)),sendiri2:r.isi('rak2').slice(pasang(r))}),
    beres:r=>r.alat('ritsleting')===m&&r.banyak('jembatan')===beda,
    umpan(r,kejadian){
      const ada=r.banyak('jembatan'),tutup=r.alat('ritsleting')===m,[k={}]=kejadian
      if(tutup&&ada===beda)return {nada:'pas',kata:'Semua kait berpasangan. Kelebihannya menahan jembatan!'}
      if(ada>beda)return {nada:'lebih',kata:'Rak pertama kehabisan kait. Di rak kedua ada yang sendirian.'}
      if(k.ke==='rak1')return {nada:'kurang',kata:'Kaitnya kembali ke rak pertama.'}
      if(k.jenis==='pindah')return {nada:'maju',kata:`${ada} kait menahan ujung jembatan.`}
      if(k.ke<k.dari)return {nada:'kurang',kata:'Krek! Ritsletingnya terbuka lagi.'}
      return {nada:'maju',kata:tutup?'Klik, klik! Masih ada kait yang tidak kebagian pasangan.':`Klik! Sudah ${pasang(r)} pasang kait bergandengan.`}
    },
    langkah(r){
      const ada=r.banyak('jembatan')
      if(ada>beda)return {jenis:'pindah',benda:r.isi('jembatan')[beda],ke:'rak1'}
      if(r.alat('ritsleting')<m)return {jenis:'putar',alat:'ritsleting',nilai:m}
      return ada<beda?{jenis:'pindah',benda:r.isi('rak1').at(ada-beda),ke:'jembatan'}:null
    },
    petunjuk(r){
      const ada=r.banyak('jembatan')
      return [
        ...(ada>beda?['Mengapa ada kait yang sendirian di rak kedua?','Lihat kait yang sudah ada di jembatan.']
          :r.alat('ritsleting')<m?['Kait mana yang sudah punya pasangan?','Tarik ritsletingnya. Satu kait bertemu satu kait.']
          :['Kait mana yang tidak kebagian pasangan?','Lihat ujung rak pertama.']),
        'Lihat, seperti ini.'
      ]
    }
  }))
}

// Yang bergerak hanya bayangan. Bayangan yang pergi harus kembali supaya raknya utuh seperti semula.
const kembali=({kait:n,pesanan,rakKedua:m,bayangan})=>{
  const benda=Object.fromEntries(bayangan.map((x,i)=>['bayang'+(i+1),{rupa:'bayang',nilai:x,panjang:x,label:String(x),nama:`bayangan ${x} kait`}]))
  const pergi=[n-pesanan-m,pesanan],semua=Object.keys(benda),perlu=pergi.map(x=>semua[bayangan.indexOf(x)])
  const jajar=r=>{
    let isi=m
    return r.isi('dinding').map(id=>{const mulai=isi;isi+=benda[id].nilai;return {benda:id,mulai,panjang:benda[id].nilai}})
  }
  return wadah({
    benda,
    wadah:{meja:{nama:'meja cahaya',muat:semua.length},dinding:{nama:'dinding bayangan',muat:semua.length}},
    letak:{meja:semua},
    baca(r){const isi=m+r.jumlah('dinding');return {mula:n,diam:m,isi,kosong:Math.max(0,n-isi),lebih:Math.max(0,isi-n),jajar:jajar(r),asli:{rak:m,gerobak:pesanan,jembatan:n-pesanan-m}}},
    beres:r=>m+r.jumlah('dinding')===n,
    umpan(r,kejadian){
      const isi=m+r.jumlah('dinding')
      if(isi===n)return {nada:'pas',kata:'Raknya utuh seperti semula. Hitungannya cocok!'}
      if(isi>n)return {nada:'lebih',kata:'Bayangannya menonjol keluar dari rak.'}
      if(kejadian[0]?.ke==='meja')return {nada:'kurang',kata:'Bayangannya kembali ke meja cahaya.'}
      return {nada:'maju',kata:`Sekarang ada ${isi} bayangan. Raknya belum penuh.`}
    },
    langkah(r){
      const salah=r.isi('dinding').findLast(id=>!perlu.includes(id)),kurang=perlu.find(id=>r.di(id)==='meja')
      return salah?{jenis:'pindah',benda:salah,ke:'meja'}:kurang?{jenis:'pindah',benda:kurang,ke:'dinding'}:null
    },
    petunjuk:r=>[
      ...(m+r.jumlah('dinding')>n?['Bayangan mana yang bukan dari rak ini?','Ingat kait yang pergi ke gerobak dan ke jembatan.']
        :['Berapa kait yang tadi pergi dari rak?','Sebagian ke gerobak, sebagian lagi ke jembatan.']),
      'Lihat, seperti ini.'
    ]
  })
}

export const angka=[
  {kait:17,pesanan:6,rakKedua:8,bayangan:[5,6,2,3]},
  {kait:15,pesanan:7,rakKedua:6,bayangan:[7,4,2,6]},
  {kait:14,pesanan:5,rakKedua:5,bayangan:[3,4,7,5]}
]

export default {
  id:'E09',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'gudang',kata:[
      {oleh:'guru',kata:'Krincing! Sebuah gerobak menjemput kait dari rak gudang.'},
      {oleh:'lipat',rasa:'cemas',kata:'Padahal ujung jembatan juga butuh kait. Cukup tidak, ya?'},
      {oleh:'kila',rasa:'semangat',kata:'Gerobak sudah memesan lebih dulu. Bismillah, kita bantu muat.'}
    ]},
    {jenis:'coba',id:'muat',tempat:'gudang',tugas:'Muat gerobak sesuai papan pesanan, lalu tarik tuasnya.',
      buka:[
        {oleh:'guru',kata:'Tarik satu kait di rel. Yang di belakangnya ikut meluncur.'},
        {oleh:'guru',kata:'Bayangan di rak menandai tempat kait yang pergi.'}
      ],
      soal:bervarian(angka,muat),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Pesanannya pas, tidak kurang dan tidak lebih.'},
        {oleh:'kila',rasa:'heran',kata:'Berapa kait yang masih ada di rak? Ayo hitung!'}
      ]},
    {jenis:'jelajah',ke:'jembatan',kata:'Bawa sisa kaitnya ke jembatan.'},
    {jenis:'coba',id:'selisih',tempat:'jembatan',tugas:'Samakan kedua rak, lalu bawa kelebihannya ke ujung jembatan.',
      buka:[
        {oleh:'tera',kata:'Dua rak menahan jembatan. Isinya harus sama banyak.'},
        {oleh:'guru',kata:'Tarik ritsletingnya. Satu kait bergandengan dengan satu kait.'}
      ],
      soal:bervarian(angka,selisih),
      tutup:[{oleh:'lipat',rasa:'senang',kata:'Pas! Ujung jembatannya tidak bergoyang lagi.'}]},
    {jenis:'jelajah',ke:'pengembalian',kata:'Di ruang pengembalian ada meja cahaya. Ayo ke sana.'},
    {jenis:'coba',id:'kembali',tempat:'pengembalian',tugas:'Susun bayangan sampai raknya penuh seperti semula.',
      buka:[
        {oleh:'tera',rasa:'heran',kata:'Hitungan kita benar tidak, ya? Aku mau memeriksanya.'},
        {oleh:'guru',kata:'Yang bergerak hanya bayangan. Kait aslinya tetap bekerja di tempatnya.'}
      ],
      soal:bervarian(angka,kembali),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Raknya utuh lagi. Tidak ada kait yang hilang.'},
        {oleh:'kila',rasa:'heran',kata:'Yang dipinjam harus kembali. Cahayaku juga cuma dititipkan, ya?'}
      ]},
    {jenis:'tanda',tempat:'pengembalian'},
    {jenis:'cerita',id:'tutup',tempat:'jembatan',kata:[
      {oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, kaitnya cukup untuk semua.'},
      {oleh:'tera',rasa:'heran',kata:'Lihat papan yang tersisa itu. Mirip anak tangga!'},
      {oleh:'kila',rasa:'semangat',kata:'Tapi belum lengkap. Nanti kita sambung, insya Allah.'}
    ]}
  ]
}
